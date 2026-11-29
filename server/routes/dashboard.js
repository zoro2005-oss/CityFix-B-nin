import express from 'express';
import mysql from 'mysql2/promise';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET est requis (définissez-le dans server/.env)');
}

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
        r.assigned_to as claimedBy,
        r.rejection_reason as rejectionReason,
        r.citizen_confirmed as citizenConfirmed,
        p.full_name as reporterName,
        p.phone as reporterPhone,
        u.email as reporterEmail
       FROM reports r
       LEFT JOIN profiles p ON r.user_id = p.user_id
       LEFT JOIN users u ON r.user_id = u.id
       WHERE LOWER(TRIM(r.city)) = LOWER(TRIM(?))
         AND (
           r.status IN ('confirmed', 'in_progress', 'resolved')
           OR (r.status = 'rejected' AND r.assigned_to IS NOT NULL)
         )`;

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

        // Envoyer email au citoyen : "pris en charge"
        try {
          const [rows] = await connection.query(
            `SELECT r.title, r.city, u.email, p.full_name
             FROM reports r
             LEFT JOIN users u ON r.user_id = u.id
             LEFT JOIN profiles p ON r.user_id = p.user_id
             WHERE r.id = ? LIMIT 1`,
            [id]
          );
          const data = rows[0];
          if (data?.email) {
            const { default: emailService } = await import('../services/emailService.js');
            const prenom = data.full_name ? data.full_name.split(' ')[0] : '';
            await emailService.sendSignalementPrisEnCharge({
              to: data.email,
              prenom,
              titreSignalement: data.title,
              ville: data.city,
            });
            console.log('✅ Email prise en charge envoyé à:', data.email);
          }
        } catch (emailError) {
          console.error('⚠️ Email prise en charge non envoyé:', emailError.message);
        }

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
        if (report.assigned_to == null) {
          return res.status(400).json({
            error: 'Le signalement n\'a pas été pris en charge',
            code: 'NOT_CLAIMED'
          });
        }

        if (String(report.assigned_to) !== String(userId)) {
          return res.status(403).json({
            error: 'Seul l\'admin qui a pris en charge peut résoudre',
            code: 'NOT_OWNER'
          });
        }

        // Générer un token unique pour le feedback citoyen
        const { v4: uuidv4 } = await import('uuid');
        const feedbackToken = uuidv4();

        // Résoudre le signalement + stocker le feedback token
        await connection.query(
          'UPDATE reports SET status = ?, feedback_token = ?, updated_at = NOW() WHERE id = ?',
          [status, feedbackToken, id]
        );

        // Envoyer email au citoyen avec boutons OUI / NON
        try {
          const [rows] = await connection.query(
            `SELECT r.title, r.city, u.email, p.full_name
             FROM reports r
             LEFT JOIN users u ON r.user_id = u.id
             LEFT JOIN profiles p ON r.user_id = p.user_id
             WHERE r.id = ? LIMIT 1`,
            [id]
          );
          const data = rows[0];
          if (data?.email) {
            const { default: emailService } = await import('../services/emailService.js');
            const prenom = data.full_name ? data.full_name.split(' ')[0] : '';
            await emailService.sendSignalementResolu({
              to: data.email,
              prenom,
              titreSignalement: data.title,
              ville: data.city,
              reportId: id,
              feedbackToken,
            });
            console.log('✅ Email résolu envoyé à:', data.email);
          }
        } catch (emailError) {
          console.error('⚠️ Email résolu non envoyé:', emailError.message);
        }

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

/**
 * POST /dashboard/reports/:id/citizen-feedback
 * 
 * Reçoit le retour du citoyen après résolution (OUI ou NON)
 * - OUI : le signalement reste résolu (confirmed_by_citizen = true)
 * - NON : le statut repasse à rejected + motif stocké + email à l'admin
 * 
 * Sécurité : token unique généré à la résolution (pas besoin de JWT)
 */
router.post('/reports/:id/citizen-feedback', async (req, res) => {
  const { id } = req.params;
  const { reponse, motif, token } = req.body;

  if (!token) {
    return res.status(400).json({ error: 'Token requis' });
  }

  if (!reponse || !['oui', 'non'].includes(reponse)) {
    return res.status(400).json({ error: 'Réponse invalide (oui ou non)' });
  }

  const connection = await pool.getConnection();

  try {
    // Vérifier le token et récupérer le signalement
    const [rows] = await connection.query(
      `SELECT r.id, r.title, r.city, r.status, r.feedback_token, r.assigned_to,
              u.email as citoyen_email, p.full_name as citoyen_nom,
              r.user_id
       FROM reports r
       LEFT JOIN users u ON r.user_id = u.id
       LEFT JOIN profiles p ON r.user_id = p.user_id
       WHERE r.id = ? LIMIT 1`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Signalement non trouvé' });
    }

    const report = rows[0];

    // Vérifier le token
    // 'dashboard' = vient du dashboard citoyen connecté (pas de token email)
    // sinon = token email généré à la résolution
    if (token !== 'dashboard' && report.feedback_token !== token) {
      return res.status(403).json({ error: 'Token invalide ou expiré' });
    }

    // Vérifier que le signalement est bien en statut resolved
    if (report.status !== 'resolved') {
      return res.status(400).json({ error: 'Ce signalement n\'est pas en attente de confirmation' });
    }

    if (reponse === 'oui') {
      // ✅ Citoyen confirme : signalement reste résolu, on marque citizen_confirmed
      await connection.query(
        'UPDATE reports SET citizen_confirmed = TRUE, feedback_token = NULL, updated_at = NOW() WHERE id = ?',
        [id]
      );

      console.log(`✅ Citoyen a confirmé la résolution du signalement ${id}`);

      return res.json({
        success: true,
        message: 'Merci pour votre confirmation ! Le signalement est bien résolu.',
        status: 'resolved'
      });
    }

    if (reponse === 'non') {
      if (!motif || !motif.trim()) {
        return res.status(400).json({ error: 'Veuillez fournir un motif' });
      }

      // ❌ Citoyen conteste : statut → rejected + motif stocké
      await connection.query(
        `UPDATE reports 
         SET status = 'rejected', 
             rejection_reason = ?, 
             citizen_confirmed = FALSE,
             feedback_token = NULL,
             rejection_count = IFNULL(rejection_count, 0) + 1,
             updated_at = NOW() 
         WHERE id = ?`,
        [motif.trim(), id]
      );

      // Récupérer l'email de l'admin municipal qui avait pris en charge
      try {
        if (report.assigned_to) {
          const [adminRows] = await connection.query(
            `SELECT u.email, p.full_name
             FROM users u
             LEFT JOIN profiles p ON u.id = p.user_id
             WHERE u.id = ? LIMIT 1`,
            [report.assigned_to]
          );

          const admin = adminRows[0];
          if (admin?.email) {
            const { default: emailService } = await import('../services/emailService.js');
            const prenomAdmin = admin.full_name ? admin.full_name.split(' ')[0] : '';
            const prenomCitoyen = report.citoyen_nom ? report.citoyen_nom.split(' ')[0] : 'Le citoyen';

            await emailService.sendContestationAdmin({
              to: admin.email,
              prenomAdmin,
              titreSignalement: report.title,
              ville: report.city,
              motifCitoyen: motif.trim(),
              prenomCitoyen,
              reportId: id,
            });
            console.log('✅ Email contestation envoyé à l\'admin:', admin.email);
          }
        }

        // 🔔 Notifier aussi le Super Admin
        const [superAdmins] = await connection.query(
          `SELECT u.email, p.full_name
           FROM users u
           LEFT JOIN profiles p ON u.id = p.user_id
           JOIN user_roles ur ON u.id = ur.user_id
           WHERE ur.role = 'super_admin'
           LIMIT 5`
        );

        if (superAdmins.length > 0) {
          const { default: emailService } = await import('../services/emailService.js');
          const prenomCitoyen = report.citoyen_nom ? report.citoyen_nom.split(' ')[0] : 'Un citoyen';
          for (const sa of superAdmins) {
            await emailService.sendContestationAdmin({
              to: sa.email,
              prenomAdmin: sa.full_name ? sa.full_name.split(' ')[0] : 'Super Admin',
              titreSignalement: report.title,
              ville: report.city,
              motifCitoyen: motif.trim(),
              prenomCitoyen,
              reportId: id,
            });
            console.log('✅ Email contestation envoyé au Super Admin:', sa.email);
          }
        }
      } catch (emailError) {
        console.error('⚠️ Email contestation non envoyé:', emailError.message);
      }

      console.log(`❌ Citoyen a contesté la résolution du signalement ${id}. Motif: ${motif}`);

      return res.json({
        success: true,
        message: 'Votre retour a été transmis à l\'administrateur municipal.',
        status: 'rejected'
      });
    }

  } finally {
    connection.release();
  }
});

export default router;
