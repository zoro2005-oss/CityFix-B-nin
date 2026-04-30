import express from 'express';
import mysql from 'mysql2/promise';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-env';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token requis' });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token invalide' });
    req.user = user;
    next();
  });
};

const requireMunicipalAdmin = async (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Non authentifié' });
  const [roles] = await pool.query(
    'SELECT role FROM user_roles WHERE user_id = ? LIMIT 1',
    [req.user.id]
  );
  if (!roles.length || roles[0].role !== 'municipal_admin') {
    return res.status(403).json({ error: 'Accès réservé aux admins municipaux' });
  }
  next();
};

const router = express.Router();

/**
 * GET /dashboard/reports
 * 
 * Récupère les signalements de la ville de l'admin municipal
 * avec les statuts : reported, pending, confirmed, in_progress, resolved
 * 
 * Sécurité:
 * - ✅ JWT token requis
 * - ✅ Rôle municipal_admin requis
 * - ✅ Filtré par la ville de l'admin (depuis user_roles.city)
 * 
 * Response:
 * - 200: Tableau d'objets Report
 * - 401: Pas de token
 * - 403: Token invalide ou rôle insuffisant
 * - 500: Erreur serveur
 */
router.get('/reports', authenticateToken, requireMunicipalAdmin, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('📊 GET /dashboard/reports');
    console.log(`  User ID: ${userId}`);
    console.log(`  Role: ${req.user.role}`);

    const connection = await pool.getConnection();

    try {
      // 1️⃣ Récupérer la ville ET catégorie de l'admin depuis user_roles et director_requests
      const [userRoles] = await connection.query(
        'SELECT city FROM user_roles WHERE user_id = ? LIMIT 1',
        [userId]
      );

      if (!userRoles.length) {
        return res.status(403).json({ 
          error: 'Ville non assignée au profil',
          code: 'NO_CITY'
        });
      }

      const adminCity = userRoles[0].city?.trim();

      if (!adminCity) {
        return res.status(403).json({ 
          error: 'Aucune ville configurée pour ce compte',
          code: 'EMPTY_CITY'
        });
      }

      // Récupérer la catégorie depuis director_requests si l'admin en a une
      const [directorData] = await connection.query(
        'SELECT category FROM director_requests WHERE user_id = ? AND status = "approved" LIMIT 1',
        [userId]
      );

      const adminCategory = directorData.length > 0 ? directorData[0].category : null;

      console.log(`  City: ${adminCity}`);
      console.log(`  Category: ${adminCategory || 'None'}`);

      // 2️⃣ Récupérer les signalements de cette ville (ET optionnellement de cette catégorie)
      // Statuts retournés : reported, pending, confirmed, in_progress, resolved
      // (exclut: rejected, draft, etc.)
      
      let query = `SELECT 
        r.id,
        r.title,
        r.description,
        r.category,
        r.status,
        r.city,
        r.image_url as imageUrl,
        r.audio_url as audioUrl,
        r.latitude,
        r.longitude,
        r.created_at as createdAt,
        r.updated_at as updatedAt,
        r.user_id as userId,
        r.claimed_by as claimedBy,
        p.full_name as reporterName,
        p.phone as reporterPhone,
        u.email as reporterEmail
       FROM reports r
       LEFT JOIN profiles p ON r.user_id = p.user_id
       LEFT JOIN users u ON r.user_id = u.id
       WHERE LOWER(TRIM(r.city)) = LOWER(TRIM(?))
         AND r.status IN ('reported', 'pending', 'confirmed', 'in_progress', 'resolved')`;

      const queryParams = [adminCity];

      // Ajouter le filtre par catégorie si l'admin municipal en a une
      if (adminCategory) {
        query += ` AND r.category = ?`;
        queryParams.push(adminCategory);
      }

      query += ` ORDER BY r.created_at DESC`;

      const [reports] = await connection.query(query, queryParams);

      console.log(`  ✅ Signalements trouvés: ${reports.length}`);

      // 3️⃣ Transformer les données pour le frontend
      const transformedReports = reports.map(report => ({
        ...report,
        // Convertir les timestamps au format ISO si nécessaire
        createdAt: report.createdAt instanceof Date ? report.createdAt.toISOString() : report.createdAt,
        updatedAt: report.updatedAt instanceof Date ? report.updatedAt.toISOString() : report.updatedAt,
      }));

      // 4️⃣ Envoyer la réponse
      res.json({
        success: true,
        count: transformedReports.length,
        city: adminCity,
        category: adminCategory,
        reports: transformedReports
      });

    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Erreur GET /dashboard/reports:', error);
    res.status(500).json({ 
      error: 'Erreur serveur lors de la récupération des signalements',
      code: 'SERVER_ERROR',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /dashboard/reports/stats
 * 
 * Statistiques des signalements pour le dashboard
 * Compte les signalements par statut
 */
router.get('/reports/stats', authenticateToken, requireMunicipalAdmin, async (req, res) => {
  try {
    const userId = req.user.id;
    const connection = await pool.getConnection();

    try {
      // Récupérer la ville de l'admin
      const [userRoles] = await connection.query(
        'SELECT city FROM user_roles WHERE user_id = ? LIMIT 1',
        [userId]
      );

      const adminCity = userRoles[0]?.city?.trim();

      if (!adminCity) {
        return res.status(403).json({ error: 'Ville non configurée' });
      }

      // Compter par statut
      const [stats] = await connection.query(
        `SELECT 
          status,
          COUNT(*) as count
         FROM reports
         WHERE LOWER(TRIM(city)) = LOWER(TRIM(?))
         GROUP BY status`,
        [adminCity]
      );

      // Transformer en objet
      const statsObject = {
        reported: 0,
        pending: 0,
        confirmed: 0,
        in_progress: 0,
        resolved: 0,
        rejected: 0,
      };

      stats.forEach(s => {
        if (statsObject.hasOwnProperty(s.status)) {
          statsObject[s.status] = s.count;
        }
      });

      res.json({
        success: true,
        city: adminCity,
        stats: statsObject,
        total: stats.reduce((sum, s) => sum + s.count, 0)
      });

    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Erreur GET /dashboard/reports/stats:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      code: 'SERVER_ERROR'
    });
  }
});

/**
 * PUT /dashboard/reports/:id/status
 * 
 * Mettre à jour le statut d'un signalement
 * Seuls les admins municipaux peuvent le faire
 * 
 * Logique de prise en charge exclusive :
 * - Status 'in_progress' : claim le report (SET claimed_by = userId)
 * - Status 'resolved' : seul celui qui a claimé peut résoudre
 */
router.put('/reports/:id/status', authenticateToken, requireMunicipalAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user.id;

    if (!status) {
      return res.status(400).json({ error: 'Statut requis' });
    }

    const validStatuses = ['reported', 'pending', 'confirmed', 'in_progress', 'resolved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Statut invalide',
        valid: validStatuses
      });
    }

    const connection = await pool.getConnection();

    try {
      // Récupérer la ville de l'admin
      const [userRoles] = await connection.query(
        'SELECT city FROM user_roles WHERE user_id = ? LIMIT 1',
        [userId]
      );

      const adminCity = userRoles[0]?.city?.trim();

      // Vérifier que le signalement appartient à la ville de l'admin
      const [reports] = await connection.query(
        'SELECT id, city, status, assigned_to FROM reports WHERE id = ?',
        [id]
      );

      if (!reports.length) {
        return res.status(404).json({ error: 'Signalement non trouvé' });
      }

      const report = reports[0];

      if (report.city.trim() !== adminCity) {
        return res.status(403).json({ 
          error: 'Accès non autorisé à ce signalement',
          code: 'CITY_MISMATCH'
        });
      }

      // ✅ Cas 1 : Passage à 'in_progress' → Claim exclusive
      if (status === 'in_progress') {
        // Vérifier que personne n'a déjà claim ce report
        if (report.assigned_to !== null) {
          return res.status(409).json({
            error: 'Déjà pris en charge par un autre admin',
            code: 'ALREADY_CLAIMED'
          });
        }

        // Claim le report (SET claimed_by = userId)
        await connection.query(
          'UPDATE reports SET status = ?, assigned_to = ?, updated_at = NOW() WHERE id = ?',
          [status, userId, id]
        );

        console.log(`✅ Signalement ${id} pris en charge par ${userId}`);

        return res.json({
          success: true,
          message: 'Signalement pris en charge',
          id,
          status,
          assignedTo: userId
        });
      }

      // ✅ Cas 2 : Passage à 'resolved' → Vérifier que c'est celui qui a claimé
      if (status === 'resolved') {
        if (report.claimed_by === null) {
          return res.status(400).json({
            error: 'Le signalement n\'a pas été pris en charge',
            code: 'NOT_CLAIMED'
          });
        }

        if (report.claimed_by.toString() !== userId.toString()) {
          return res.status(403).json({
            error: 'Seul l\'admin qui a pris en charge peut résoudre',
            code: 'NOT_OWNER'
          });
        }

        // Résoudre le signalement
        await connection.query(
          'UPDATE reports SET status = ?, updated_at = NOW() WHERE id = ?',
          [status, id]
        );

        console.log(`✅ Signalement ${id} marqué comme résolu par ${userId}`);

        return res.json({
          success: true,
          message: 'Signalement marqué comme résolu',
          id,
          status
        });
      }

      // ✅ Cas 3 : Remise en attente → libérer le claim
      if (status === 'confirmed') {
        await connection.query(
          'UPDATE reports SET status = ?, assigned_to = NULL, updated_at = NOW() WHERE id = ?',
          [status, id]
        );

        return res.json({
          success: true,
          message: 'Signalement remis en attente',
          id,
          status
        });
      }

      // ✅ Cas 3 : Autres statuts (rejected, pending, etc.)
      await connection.query(
        'UPDATE reports SET status = ?, updated_at = NOW() WHERE id = ?',
        [status, id]
      );

      if (status === 'rejected') {
        try {
          const [rows] = await connection.query(
            `SELECT r.title, r.city, u.email, p.full_name
             FROM reports r
             LEFT JOIN users u ON r.user_id = u.id
             LEFT JOIN profiles p ON r.user_id = p.user_id
             WHERE r.id = ?
             LIMIT 1`,
            [id]
          );

          const reportWithUser = rows[0];

          if (reportWithUser?.email) {
            const { default: emailService } = await import('../services/emailService.js');
            await emailService.sendSignalementRejete({
              to: reportWithUser.email,
              prenom: reportWithUser.full_name,
              titreSignalement: reportWithUser.title,
              raisonRejet: req.body.raisonRejet,
              ville: reportWithUser.city,
            });
          }
        } catch (emailError) {
          console.error('❌ Email rejet non envoyé:', emailError);
        }
      }

      console.log(`✅ Signalement ${id} mis à jour: ${status}`);

      res.json({
        success: true,
        message: 'Statut mis à jour',
        id,
        status
      });

    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Erreur PUT /dashboard/reports/:id/status:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      code: 'SERVER_ERROR'
    });
  }
});

export default router;
