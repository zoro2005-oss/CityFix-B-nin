import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuration de Multer pour FormData
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-env';

// Pool de connexions MySQL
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

// ============================================================
// MIDDLEWARE D'AUTHENTIFICATION
// ============================================================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// ============================================================
// ROUTES PUBLIQUES
// ============================================================

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Backend is running ✅' });
});

// ============================================================
// AUTHENTIFICATION - INSCRIPTION
// ============================================================
app.post('/auth/signup', async (req, res) => {
  try {
    const { email, password, full_name } = req.body;

    // Validation
    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Email, password et full_name requis' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password doit être au moins 6 caractères' });
    }

    const connection = await pool.getConnection();

    // Vérifier si l'email existe déjà
    const [existingUser] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      await connection.release();
      return res.status(400).json({ error: 'Email déjà utilisé' });
    }

    // Hash le password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer l'utilisateur
    const userId = uuidv4();
    await connection.query(
      'INSERT INTO users (id, email, password_hash, email_verified, is_active) VALUES (?, ?, ?, TRUE, TRUE)',
      [userId, email, hashedPassword]
    );

    // Créer le profil
    const profileId = uuidv4();
    await connection.query(
      'INSERT INTO profiles (id, user_id, full_name) VALUES (?, ?, ?)',
      [profileId, userId, full_name]
    );

    // Assigner le rôle citizen
    const roleId = uuidv4();
    await connection.query(
      'INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)',
      [roleId, userId, 'citizen']
    );

    // Créer un JWT token (AVEC ROLE INCLUS!)
    const token = jwt.sign(
      { 
        id: userId, 
        email: email,
        role: 'citizen'  // ✅ IMPORTANT: inclure le rôle dans le JWT
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    await connection.release();

    res.status(201).json({
      success: true,
      message: 'Compte créé avec succès',
      token: token,
      user: {
        id: userId,
        email: email,
        full_name: full_name,
        role: 'citizen'  // ✅ Inclure dans la réponse aussi
      }
    });

  } catch (error) {
    console.error('Error signup:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// AUTHENTIFICATION - CONNEXION
// ============================================================
app.post('/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et password requis' });
    }

    const connection = await pool.getConnection();

    // Trouver l'utilisateur
    const [users] = await connection.query(
      'SELECT u.id, u.email, u.password_hash, p.full_name FROM users u LEFT JOIN profiles p ON u.id = p.user_id WHERE u.email = ?',
      [email]
    );

    if (users.length === 0) {
      await connection.release();
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const user = users[0];

    // Vérifier le password
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      await connection.release();
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Récupérer le rôle depuis la table user_roles
    const [roles] = await connection.query(
      'SELECT role FROM user_roles WHERE user_id = ? LIMIT 1',
      [user.id]
    );

    const userRole = roles.length > 0 ? roles[0].role : 'citizen';

    // Créer un JWT token avec le role inclus
    const token = jwt.sign(
      { id: user.id, email: user.email, role: userRole },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    await connection.release();

    // Inclure le rôle dans la réponse JSON
    res.json({
      success: true,
      message: 'Connexion réussie',
      role: userRole,
      token: token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name || '',
        role: userRole  // Include role in user object
      }
    });

  } catch (error) {
    console.error('Error signin:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// UTILISATEURS - Récupérer le profil courant
// ============================================================
app.get('/users/profile', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();

    // Récupérer les infos de base
    const [users] = await connection.query(
      `SELECT u.id, u.email, p.full_name, p.phone, p.city, p.avatar_url
       FROM users u
       LEFT JOIN profiles p ON u.id = p.user_id
       WHERE u.id = ?`,
      [req.user.id]
    );

    if (users.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    // Récupérer TOUS les rôles de l'utilisateur
    const [roles] = await connection.query(
      `SELECT role, city FROM user_roles WHERE user_id = ?`,
      [req.user.id]
    );

    await connection.release();

    const user = users[0];
    
    // Ajouter les rôles à la réponse
    res.json({
      ...user,
      roles: roles || [] // Tableau des rôles
    });

  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// UTILISATEURS - Mettre à jour le profil
// ============================================================
app.put('/users/profile', authenticateToken, async (req, res) => {
  try {
    const { full_name, phone, city, avatar_url } = req.body;
    const connection = await pool.getConnection();

    await connection.query(
      'UPDATE profiles SET full_name = ?, phone = ?, city = ?, avatar_url = ? WHERE user_id = ?',
      [full_name, phone, city, avatar_url, req.user.id]
    );

    await connection.release();

    res.json({ success: true, message: 'Profil mis à jour' });

  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENTS - Créer
// ============================================================
app.post('/reports', authenticateToken, upload.fields([{ name: 'image_url' }, { name: 'audio_url' }]), async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      address,
      city,
      latitude,
      longitude,
      image_url,
      audio_url
    } = req.body;

    if (!title || !description || !category || !address || !city || !latitude || !longitude) {
      return res.status(400).json({ error: 'Données requises manquantes' });
    }

    const connection = await pool.getConnection();
    const reportId = uuidv4();

    // Convertir les fichiers en Base64 si présents
    let imageDataUrl = image_url;
    let audioDataUrl = audio_url;

    if (req.files.image_url && req.files.image_url[0]) {
      const imageBuffer = req.files.image_url[0].buffer;
      const mimeType = req.files.image_url[0].mimetype;
      imageDataUrl = `data:${mimeType};base64,${imageBuffer.toString('base64')}`;
    }

    if (req.files.audio_url && req.files.audio_url[0]) {
      const audioBuffer = req.files.audio_url[0].buffer;
      const mimeType = req.files.audio_url[0].mimetype;
      audioDataUrl = `data:${mimeType};base64,${audioBuffer.toString('base64')}`;
    }

    await connection.query(
      `INSERT INTO reports (
        id, user_id, title, description, category, status,
        address, city, latitude, longitude, image_url, audio_url
      ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`,
      [reportId, req.user.id, title, description, category, address, city, latitude, longitude, imageDataUrl, audioDataUrl]
    );

    // Récupérer le signalement créé
    const [reports] = await connection.query(
      'SELECT * FROM reports WHERE id = ?',
      [reportId]
    );

    await connection.release();

    res.status(201).json({
      success: true,
      message: 'Signalement créé',
      report: reports[0]
    });

  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENTS - Récupérer tous
// ============================================================
app.get('/reports', async (req, res) => {
  try {
    const { status, city } = req.query;
    
    let sql = `SELECT r.*, p.full_name as reporter_name
               FROM reports r
               LEFT JOIN profiles p ON r.user_id = p.user_id
               WHERE 1=1`;
    const params = [];

    // 🔥 FILTRE PAR STATUT (si fourni)
    if (status) {
      sql += ` AND r.status = ?`;
      params.push(status);
    }

    // 🔥 FILTRE PAR VILLE (si fourni)
    if (city) {
      sql += ` AND r.city = ?`;
      params.push(city);
    }

    sql += ` ORDER BY r.created_at DESC`;

    console.log("📋 GET /reports - Filtres:", { status, city });
    console.log("🔍 SQL:", sql);

    const [rows] = await pool.query(sql, params);
    console.log("🔥 REPORTS RESULT:", rows.length);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

// ============================================================
// DASHBOARD SIGNALEMENTS - Pour Municipal Admin
// Retourne UNIQUEMENT signalements VALIDÉS de sa ville
// Sécurité: filtre automatique par rôle et ville
// ============================================================
app.get('/dashboard/reports', authenticateToken, async (req, res) => {
  try {
    console.log('🔐 GET /dashboard/reports - User ID:', req.user.id);
    console.log('🔐 req.user full object:', req.user);
    
    const connection = await pool.getConnection();

    // 1️⃣ Récupérer le rôle et la ville de l'utilisateur
    const [userRoles] = await connection.query(
      `SELECT role, city FROM user_roles WHERE user_id = ? LIMIT 1`,
      [req.user.id]
    );

    console.log('🔍 userRoles query result:', userRoles);

    if (!userRoles.length) {
      await connection.release();
      console.log('❌ Utilisateur sans rôle assigné');
      return res.status(403).json({ error: 'Rôle non assigné' });
    }

    const role = userRoles[0]?.role;
    const city = userRoles[0]?.city?.trim();
    console.log('👤 User role:', role, 'city:', city);
    console.log('🔍 ROLE DB:', role);
    console.log('🔍 CITY DB:', city);
    console.log('🔍 USER TOKEN:', req.user);
    console.log('📊 Searching for reports with city:', city, 'and statuses: reported, pending, confirmed, in_progress, resolved');

    // 2️⃣ Construire la requête selon le rôle
    let sql = `SELECT r.*, p.full_name as reporter_name
               FROM reports r
               LEFT JOIN profiles p ON r.user_id = p.user_id
               WHERE 1=1`;
    const params = [];

    if (role === 'municipal_admin') {
      // 🔒 MUNICIPAL ADMIN: voir TOUS les signalements de sa ville (tous statuts sauf rejected)
      sql += ` AND LOWER(TRIM(r.city)) = LOWER(TRIM(?)) AND r.status IN ('reported', 'pending', 'confirmed', 'in_progress', 'resolved')`;
      params.push(city);
      console.log('🏙️ Filter: MUNICIPAL_ADMIN - city:', city);
    } else if (role === 'super_admin') {
      // 📊 SUPER_ADMIN: voir tous les signalements VALIDÉS
      sql += ` AND r.status IN ('confirmed', 'in_progress', 'resolved')`;
      console.log('🔑 Filter: SUPER_ADMIN - all cities, validated only');
    } else {
      // ❌ Rôle non autorisé
      await connection.release();
      return res.status(403).json({ error: 'Rôle non autorisé pour ce dashboard' });
    }

    sql += ` ORDER BY r.created_at DESC`;

    console.log('🔍 SQL Query:', sql);
    console.log('🔍 SQL Params:', params);
    const [reports] = await connection.query(sql, params);
    
    console.log('✅ Dashboard reports result:', reports.length, 'signalements trouvés');
    if (reports.length === 0) {
      console.log('⚠️  Aucun signalement trouvé. Vérification des données en base...');
      // Debug: vérifier ce qui existe dans la DB
      const [allReports] = await connection.query(
        `SELECT DISTINCT city, status, COUNT(*) as count FROM reports GROUP BY city, status`
      );
      console.log('📊 Signalements en DB (par ville/statut):', allReports);
    }
    
    await connection.release();

    res.json(reports);

  } catch (error) {
    console.error('❌ Error getting dashboard reports:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENTS - Mes signalements (utilisateur connecté)
// Retourne TOUS les statuts pour le citoyen connecté
// IMPORTANT: Cette route DOIT être avant /reports/:id
// ============================================================
app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  try {
    console.log('GET /reports/my-reports - User ID:', req.user.id);
    
    const connection = await pool.getConnection();

    // Récupérer tous les signalements de l'utilisateur connecté
    // sans filtrage de statut (inclut pending, rejected, etc.)
    const [reports] = await connection.query(
      `SELECT r.*, p.full_name as reporter_name
       FROM reports r
       LEFT JOIN profiles p ON r.user_id = p.user_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    await connection.release();

    console.log('GET /reports/my-reports - Trouvé:', reports.length, 'signalements');

    res.json(reports);

  } catch (error) {
    console.error('Error getting my reports:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENTS - Récupérer par ID
// ============================================================
app.get('/reports/:id', async (req, res) => {
  try {
    const connection = await pool.getConnection();

    const [reports] = await connection.query(
      `SELECT r.*, p.full_name as reporter_name
       FROM reports r
       LEFT JOIN profiles p ON r.user_id = p.user_id
       WHERE r.id = ?`,
      [req.params.id]
    );

    await connection.release();

    if (reports.length === 0) {
      return res.status(404).json({ error: 'Signalement non trouvé' });
    }

    res.json(reports[0]);

  } catch (error) {
    console.error('Error getting report:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENTS - Valider (SuperAdmin)
// ============================================================
app.put('/reports/:id/validate', async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      "UPDATE reports SET status = 'confirmed' WHERE id = ?",
      [id]
    );

    console.log('✅ Signalement validé:', id);
    res.json({ message: 'Signalement validé' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============================================================
// SIGNALEMENTS - Rejeter (SuperAdmin)
// ============================================================
app.put('/reports/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;

    console.log('🔴 REJECT ID:', id);
    console.log('📝 REASON:', rejection_reason);

    const sql = `
      UPDATE reports
      SET 
        status = 'rejected',
        rejection_reason = ?,
        rejection_count = IFNULL(rejection_count, 0) + 1
      WHERE id = ?
    `;

    const [result] = await pool.execute(sql, [
      rejection_reason || null,
      id
    ]);

    console.log('✅ SQL RESULT:', result);

    if (result.affectedRows === 0) {
      console.log('❌ No rows affected - Report not found');
      return res.status(404).json({
        message: 'Signalement introuvable ou non modifié'
      });
    }

    console.log('❌ Signalement rejeté:', id, 'Motif:', rejection_reason);
    
    return res.json({
      message: 'Rejet effectué avec succès',
      rejection_reason
    });

  } catch (err) {
    console.error('🔴 REJECT ERROR:', err);

    return res.status(500).json({
      message: 'Échec du rejet',
      error: err.message
    });
  }
});

// ============================================================
// SIGNALEMENTS - Mettre à jour (Édition complète)
// ============================================================
app.put('/reports/:id', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    console.log('🔄 PUT /reports/:id - START');
    console.log('📥 ID:', req.params.id);
    console.log('📥 Body:', req.body);
    console.log('📥 Headers:', req.headers['content-type']);
    
    // Vérifier que c'est l'auteur ou un admin
    const [reports] = await connection.query(
      'SELECT user_id, status FROM reports WHERE id = ?',
      [req.params.id]
    );

    if (reports.length === 0) {
      await connection.release();
      console.error('❌ Report not found:', req.params.id);
      return res.status(404).json({ error: 'Signalement non trouvé' });
    }

    if (reports[0].user_id !== req.user.id && req.user.role !== 'super_admin') {
      await connection.release();
      console.error('❌ Unauthorized:', req.user.id, 'vs', reports[0].user_id);
      return res.status(403).json({ error: 'Non autorisé' });
    }

    // Extraire les données du body
    const { 
      title, 
      description, 
      category, 
      city, 
      address,
      latitude,
      longitude
    } = req.body;

    console.log('📝 Extracted fields:', { title, description, category, city, address, latitude, longitude });

    // Si le signalement était rejeté, le remettre en attente
    const currentStatus = reports[0].status;
    const newStatus = currentStatus === 'rejected' ? 'pending' : currentStatus;
    
    console.log('🔄 Status change:', currentStatus, '→', newStatus);

    // Construire la requête UPDATE dynamique
    const updateFields = [];
    const updateValues = [];

    if (title !== undefined) {
      updateFields.push('title = ?');
      updateValues.push(title);
    }
    if (description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(description);
    }
    if (category !== undefined) {
      updateFields.push('category = ?');
      updateValues.push(category);
    }
    if (city !== undefined) {
      updateFields.push('city = ?');
      updateValues.push(city);
    }
    if (address !== undefined) {
      updateFields.push('address = ?');
      updateValues.push(address);
    }
    if (latitude !== undefined) {
      updateFields.push('latitude = ?');
      updateValues.push(latitude);
    }
    if (longitude !== undefined) {
      updateFields.push('longitude = ?');
      updateValues.push(longitude);
    }

    // Toujours mettre à jour le statut (surtout si rejeté → pending)
    updateFields.push('status = ?');
    updateValues.push(newStatus);

    // Si le signalement était rejeté, effacer le motif de rejet
    if (currentStatus === 'rejected') {
      updateFields.push('rejection_reason = NULL');
    }

    // Ajouter updated_at
    updateFields.push('updated_at = NOW()');

    // Ajouter l'ID à la fin
    updateValues.push(req.params.id);

    // Construire la requête SQL
    const sql = `UPDATE reports SET ${updateFields.join(', ')} WHERE id = ?`;
    
    console.log('🔄 UPDATE SQL:', sql);
    console.log('📝 Update values:', updateValues);

    const [result] = await connection.execute(sql, updateValues);

    console.log('📊 Result:', { affectedRows: result.affectedRows, changedRows: result.changedRows });

    await connection.release();

    if (result.affectedRows === 0) {
      console.log('❌ No rows affected - Update failed');
      return res.status(404).json({
        error: 'Signalement introuvable ou non modifié',
        details: { affectedRows: result.affectedRows, id: req.params.id }
      });
    }

    console.log('✅ Signalement mis à jour avec succès:', req.params.id, 'Nouveau statut:', newStatus);
    
    res.json({ 
      success: true, 
      message: 'Signalement mis à jour avec succès',
      id: req.params.id,
      status: newStatus,
      affectedRows: result.affectedRows
    });

  } catch (error) {
    console.error('❌ Error updating report:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// COMMENTAIRES - Créer
// ============================================================
app.post('/reports/:report_id/comments', authenticateToken, async (req, res) => {
  try {
    const { content } = req.body;
    const { report_id } = req.params;

    if (!content) {
      return res.status(400).json({ error: 'Contenu requis' });
    }

    const connection = await pool.getConnection();
    const commentId = uuidv4();

    // Vérifier que le signalement existe
    const [reports] = await connection.query(
      'SELECT id FROM reports WHERE id = ?',
      [report_id]
    );

    if (reports.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Signalement non trouvé' });
    }

    // Créer le commentaire
    await connection.query(
      `INSERT INTO comments (id, report_id, user_id, content, is_admin_comment)
       VALUES (?, ?, ?, ?, FALSE)`,
      [commentId, report_id, req.user.id, content]
    );

    // Augmenter le compteur
    await connection.query(
      'UPDATE reports SET comments_count = comments_count + 1 WHERE id = ?',
      [report_id]
    );

    // Récupérer le commentaire créé
    const [comments] = await connection.query(
      `SELECT c.*, p.full_name
       FROM comments c
       LEFT JOIN profiles p ON c.user_id = p.user_id
       WHERE c.id = ?`,
      [commentId]
    );

    await connection.release();

    res.status(201).json({
      success: true,
      message: 'Commentaire créé',
      comment: comments[0]
    });

  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// COMMENTAIRES - Récupérer tous pour un signalement
// ============================================================
app.get('/reports/:report_id/comments', async (req, res) => {
  try {
    const connection = await pool.getConnection();

    const [comments] = await connection.query(
      `SELECT c.*, p.full_name
       FROM comments c
       LEFT JOIN profiles p ON c.user_id = p.user_id
       WHERE c.report_id = ?
       ORDER BY c.created_at DESC`,
      [req.params.report_id]
    );

    await connection.release();

    res.json(comments);

  } catch (error) {
    console.error('Error getting comments:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// VOTES - Créer/Ajouter un vote
// ============================================================
app.post('/reports/:report_id/vote', authenticateToken, async (req, res) => {
  try {
    const { report_id } = req.params;
    const connection = await pool.getConnection();

    // Vérifier que le signalement existe
    const [reports] = await connection.query(
      'SELECT id FROM reports WHERE id = ?',
      [report_id]
    );

    if (reports.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Signalement non trouvé' });
    }

    // Vérifier que l'utilisateur n'a pas déjà voté
    const [existingVotes] = await connection.query(
      'SELECT id FROM votes WHERE report_id = ? AND user_id = ?',
      [report_id, req.user.id]
    );

    if (existingVotes.length > 0) {
      await connection.release();
      return res.status(400).json({ error: 'Vous avez déjà voté' });
    }

    // Créer le vote
    const voteId = uuidv4();
    await connection.query(
      'INSERT INTO votes (id, report_id, user_id) VALUES (?, ?, ?)',
      [voteId, report_id, req.user.id]
    );

    // Augmenter le compteur
    await connection.query(
      'UPDATE reports SET votes_count = votes_count + 1 WHERE id = ?',
      [report_id]
    );

    await connection.release();

    res.status(201).json({ success: true, message: 'Vote ajouté' });

  } catch (error) {
    console.error('Error creating vote:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// VOTES - Retirer un vote
// ============================================================
app.delete('/reports/:report_id/vote', authenticateToken, async (req, res) => {
  try {
    const { report_id } = req.params;
    const connection = await pool.getConnection();

    // Supprimer le vote
    const [result] = await connection.query(
      'DELETE FROM votes WHERE report_id = ? AND user_id = ?',
      [report_id, req.user.id]
    );

    if (result.affectedRows === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Vote non trouvé' });
    }

    // Diminuer le compteur
    await connection.query(
      'UPDATE reports SET votes_count = votes_count - 1 WHERE id = ?',
      [report_id]
    );

    await connection.release();

    res.json({ success: true, message: 'Vote retiré' });

  } catch (error) {
    console.error('Error deleting vote:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// DIRIGEANTS - Inscription avec demande en attente
// ============================================================
app.post('/auth/director-signup', async (req, res) => {
  try {
    const { email, password, first_name, last_name, category, department, commune } = req.body;

    // Validation
    if (!email || !password || !first_name || !last_name || !category || !department || !commune) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password doit être au moins 6 caractères' });
    }

    const connection = await pool.getConnection();

    // Vérifier si l'email existe déjà
    const [existingUser] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      await connection.release();
      return res.status(400).json({ error: 'Email déjà utilisé' });
    }

    // Hash le password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer l'utilisateur
    const userId = uuidv4();
    const fullName = `${first_name} ${last_name}`;
    await connection.query(
      'INSERT INTO users (id, email, password_hash, email_verified, is_active) VALUES (?, ?, ?, TRUE, TRUE)',
      [userId, email, hashedPassword]
    );

    // Créer le profil
    const profileId = uuidv4();
    await connection.query(
      'INSERT INTO profiles (id, user_id, full_name, city) VALUES (?, ?, ?, ?)',
      [profileId, userId, fullName, commune]
    );

    // Assigner le rôle citizen temporairement (en attente de validation)
    const roleId = uuidv4();
    await connection.query(
      'INSERT INTO user_roles (id, user_id, role, city) VALUES (?, ?, ?, ?)',
      [roleId, userId, 'citizen', commune]
    );

    // Créer la demande de dirigeant
    const requestId = uuidv4();
    await connection.query(
      `INSERT INTO director_requests (id, user_id, category, department, commune, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [requestId, userId, category, department, commune]
    );

    // Créer un JWT token
    const token = jwt.sign(
      { id: userId, email: email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    await connection.release();

    res.status(201).json({
      success: true,
      message: 'Demande créée avec succès',
      token: token,
      user: {
        id: userId,
        email: email,
        full_name: fullName,
        role: 'citizen',
        request_status: 'pending'
      }
    });

  } catch (error) {
    console.error('Error director signup:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// DIRIGEANTS - Récupérer les demandes (Super Admin)
// ============================================================
app.get('/admin/director-requests', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est super_admin (rôle depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const connection = await pool.getConnection();

    // Récupérer toutes les demandes
    const [requests] = await connection.query(
      `SELECT dr.*, p.full_name, u.email
       FROM director_requests dr
       LEFT JOIN profiles p ON dr.user_id = p.user_id
       LEFT JOIN users u ON dr.user_id = u.id
       ORDER BY dr.created_at DESC`
    );

    await connection.release();

    res.json(requests);

  } catch (error) {
    console.error('Error getting director requests:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// DIRIGEANTS - Récupérer une demande (Super Admin)
// ============================================================
app.get('/admin/director-requests/:id', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est super_admin (rôle depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const connection = await pool.getConnection();

    // Récupérer la demande avec les infos de l'utilisateur
    const [requests] = await connection.query(
      `SELECT dr.*, u.email, p.full_name, p.phone
       FROM director_requests dr
       LEFT JOIN users u ON dr.user_id = u.id
       LEFT JOIN profiles p ON u.id = p.user_id
       WHERE dr.id = ?`,
      [req.params.id]
    );

    await connection.release();

    if (requests.length === 0) {
      return res.status(404).json({ error: 'Demande non trouvée' });
    }

    res.json(requests[0]);

  } catch (error) {
    console.error('Error getting director request:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// DIRIGEANTS - Valider une demande (Super Admin)
// ============================================================
app.post('/admin/director-requests/:id/approve', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est super_admin (rôle depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const connection = await pool.getConnection();

    // Récupérer la demande
    const [requests] = await connection.query(
      'SELECT * FROM director_requests WHERE id = ?',
      [req.params.id]
    );

    if (requests.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Demande non trouvée' });
    }

    const request = requests[0];

    // Mettre à jour le statut de la demande
    await connection.query(
      `UPDATE director_requests 
       SET status = 'approved', reviewed_at = NOW(), reviewed_by = ?
       WHERE id = ?`,
      [req.user.id, req.params.id]
    );

    // Mettre à jour le rôle de l'utilisateur
    await connection.query(
      `UPDATE user_roles SET role = 'municipal_admin', city = ?
       WHERE user_id = ?`,
      [request.commune, request.user_id]
    );

    await connection.release();

    res.json({ success: true, message: 'Demande approuvée' });

  } catch (error) {
    console.error('Error approving request:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// DIRIGEANTS - Rejeter une demande (Super Admin)
// ============================================================
app.post('/admin/director-requests/:id/reject', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est super_admin (rôle depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const connection = await pool.getConnection();

    // Mettre à jour le statut de la demande
    await connection.query(
      `UPDATE director_requests 
       SET status = 'rejected', reviewed_at = NOW(), reviewed_by = ?
       WHERE id = ?`,
      [req.user.id, req.params.id]
    );

    await connection.release();

    res.json({ success: true, message: 'Demande rejetée' });

  } catch (error) {
    console.error('Error rejecting request:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENT - PRENDRE EN CHARGE (Municipal Admin)
// Assign report to current user if not already assigned
// ============================================================
app.put('/reports/:id/claim', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const reportId = req.params.id;

    console.log('🔐 PUT /reports/:id/claim - User ID:', req.user.id);

    // 1️⃣ Récupérer le signalement
    const [reports] = await connection.query(
      'SELECT assigned_to, status, city FROM reports WHERE id = ?',
      [reportId]
    );

    if (reports.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Signalement introuvable' });
    }

    const report = reports[0];
    console.log('📋 Report found - assigned_to:', report.assigned_to, 'status:', report.status);

    // 2️⃣ Bloquer si déjà pris en charge
    if (report.assigned_to !== null) {
      await connection.release();
      console.log('❌ Déjà pris par:', report.assigned_to);
      return res.status(400).json({
        error: 'Signalement déjà pris en charge par un autre administrateur'
      });
    }

    // 3️⃣ Vérifier que c'est dans sa zone (double check sécurité)
    const [roles] = await connection.query(
      'SELECT city FROM user_roles WHERE user_id = ? AND role = ?',
      [req.user.id, 'municipal_admin']
    );

    if (roles.length === 0 || roles[0].city !== report.city) {
      await connection.release();
      return res.status(403).json({
        error: 'Ce signalement n\'est pas dans votre zone'
      });
    }

    // 4️⃣ Assigner à l'admin connecté et mettre statut en cours
    await connection.query(
      `UPDATE reports 
       SET assigned_to = ?, status = 'in_progress', updated_at = NOW()
       WHERE id = ?`,
      [req.user.id, reportId]
    );

    await connection.release();

    console.log('✅ Signalement pris en charge par:', req.user.id);
    res.json({
      success: true,
      message: 'Signalement pris en charge avec succès',
      status: 'in_progress'
    });

  } catch (error) {
    console.error('❌ Error claiming report:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// ADMIN - Mettre à jour le statut d'un signalement (Municipal Admin)
// ============================================================
app.put('/admin/reports/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;

    // Vérifier que l'utilisateur est admin (rôle depuis le JWT token)
    const userRole = req.user.role;
    
    if (!userRole || !['municipal_admin', 'super_admin'].includes(userRole)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const connection = await pool.getConnection();

    // Récupérer le signalement
    const [reports] = await connection.query(
      'SELECT * FROM reports WHERE id = ?',
      [req.params.id]
    );

    if (reports.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Signalement non trouvé' });
    }

    // Pour municipal_admin, vérifier que c'est dans sa ville
    if (userRole === 'municipal_admin') {
      const [roleData] = await connection.query(
        'SELECT city FROM user_roles WHERE user_id = ? AND role = ? LIMIT 1',
        [req.user.id, 'municipal_admin']
      );
      
      if (roleData.length > 0 && roleData[0].city !== reports[0].city) {
        await connection.release();
        return res.status(403).json({ error: 'Ce signalement n\'est pas dans votre zone' });
      }
    }

    // Mettre à jour le statut
    await connection.query(
      'UPDATE reports SET status = ?, assigned_to = ? WHERE id = ?',
      [status, req.user.id, req.params.id]
    );

    await connection.release();

    res.json({ success: true, message: 'Statut mis à jour' });

  } catch (error) {
    console.error('Error updating report status:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// ADMIN - Récupérer les statistiques (Admin)
// ============================================================
app.get('/admin/stats', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin (rôle depuis le JWT token)
    const userRole = req.user.role;
    
    if (!userRole || !['municipal_admin', 'super_admin'].includes(userRole)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const connection = await pool.getConnection();
    const role = userRole;

    // Récupérer la ville si municipal_admin
    let city = null;
    if (role === 'municipal_admin') {
      const [roleData] = await connection.query(
        'SELECT city FROM user_roles WHERE user_id = ?',
        [req.user.id]
      );
      city = roleData[0]?.city;
    }

    let stats = {};

    if (role === 'super_admin') {
      // Stats globales pour super_admin
      const [[totalReports]] = await connection.query('SELECT COUNT(*) as count FROM reports');
      const [[pendingReports]] = await connection.query('SELECT COUNT(*) as count FROM reports WHERE status IN ("pending", "reported")');
      const [[inProgressReports]] = await connection.query('SELECT COUNT(*) as count FROM reports WHERE status = "in_progress"');
      const [[resolvedReports]] = await connection.query('SELECT COUNT(*) as count FROM reports WHERE status = "resolved"');
      const [[totalUsers]] = await connection.query('SELECT COUNT(*) as count FROM users');
      const [[pendingRequests]] = await connection.query('SELECT COUNT(*) as count FROM director_requests WHERE status = "pending"');

      stats = {
        totalReports: totalReports.count,
        pendingReports: pendingReports.count,
        inProgressReports: inProgressReports.count,
        resolvedReports: resolvedReports.count,
        totalUsers: totalUsers.count,
        pendingRequests: pendingRequests.count
      };
    } else {
      // Stats pour municipal_admin (sa ville uniquement)
      const [[totalReports]] = await connection.query('SELECT COUNT(*) as count FROM reports WHERE city = ?', [city]);
      const [[pendingReports]] = await connection.query('SELECT COUNT(*) as count FROM reports WHERE city = ? AND status IN ("pending", "reported")', [city]);
      const [[inProgressReports]] = await connection.query('SELECT COUNT(*) as count FROM reports WHERE city = ? AND status = "in_progress"', [city]);
      const [[resolvedReports]] = await connection.query('SELECT COUNT(*) as count FROM reports WHERE city = ? AND status = "resolved"', [city]);

      stats = {
        city: city,
        totalReports: totalReports.count,
        pendingReports: pendingReports.count,
        inProgressReports: inProgressReports.count,
        resolvedReports: resolvedReports.count
      };
    }

    await connection.release();

    res.json(stats);

  } catch (error) {
    console.error('Error getting admin stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// ADMIN - Recherche globale (Super Admin)
// ============================================================
app.get('/admin/search', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est super_admin (rôle depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const { q } = req.query;
    
    if (!q || q.length < 2) {
      await connection.release();
      return res.json([]);
    }
    
    const searchTerm = `%${q}%`;
    
    // Rechercher dans les signalements (LIMIT 10)
    const [reports] = await connection.query(
      `SELECT id, title, city, category, status 
       FROM reports 
       WHERE title LIKE ? OR description LIKE ? OR city LIKE ?
       LIMIT 10`,
      [searchTerm, searchTerm, searchTerm]
    );
    
    // Rechercher dans les utilisateurs (LIMIT 10)
    const [users] = await connection.query(
      `SELECT u.id, p.full_name as name, u.email, ur.role 
       FROM users u
       LEFT JOIN profiles p ON u.id = p.user_id
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       WHERE p.full_name LIKE ? OR u.email LIKE ?
       LIMIT 10`,
      [searchTerm, searchTerm]
    );
    
    await connection.release();
    
    // Formater les résultats
    const formattedResults = [
      ...reports.map(r => ({ type: 'report', ...r })),
      ...users.map(u => ({ type: 'user', ...u }))
    ];
    
    res.json(formattedResults);
  } catch (error) {
    console.error('Erreur recherche:', error);
    res.status(500).json({ error: 'Erreur lors de la recherche' });
  }
});

// ============================================================
// ADMIN - Récupérer les utilisateurs (Super Admin)
// ============================================================
app.get('/admin/users', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est super_admin (rôle depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const connection = await pool.getConnection();

    const [users] = await connection.query(
      `SELECT u.id, u.email, u.is_active, u.created_at, p.full_name, p.city, ur.role
       FROM users u
       LEFT JOIN profiles p ON u.id = p.user_id
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       ORDER BY u.created_at DESC`
    );

    await connection.release();

    res.json(users);

  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// ADMIN - Désactiver un utilisateur (Super Admin)
// ============================================================
app.put('/admin/users/:id/deactivate', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est super_admin (rôle depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const connection = await pool.getConnection();

    await connection.query(
      'UPDATE users SET is_active = FALSE WHERE id = ?',
      [req.params.id]
    );

    await connection.release();

    res.json({ success: true, message: 'Utilisateur désactivé' });

  } catch (error) {
    console.error('Error deactivating user:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// Vérifier le statut de demande du dirigeant
// ============================================================
app.get('/users/director-request', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();

    const [requests] = await connection.query(
      `SELECT * FROM director_requests WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
      [req.user.id]
    );

    await connection.release();

    if (requests.length === 0) {
      return res.json({ hasRequest: false });
    }

    res.json({ hasRequest: true, request: requests[0] });

  } catch (error) {
    console.error('Error getting director request:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// GESTION D'ERREUR GLOBALE POUR MULTER
// ============================================================
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      error: err.message
    });
  }
  
  // Gérer les autres erreurs
  res.status(500).json({
    error: "Erreur serveur"
  });
});

// ============================================================
// Démarrer le serveur
// ============================================================
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 Backend MySQL is running on http://localhost:${PORT}`);
  console.log(`📊 MySQL: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
  console.log(`🔐 Authentication: JWT enabled`);
});
