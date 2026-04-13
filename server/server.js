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

    // Créer un JWT token
    const token = jwt.sign(
      { id: userId, email: email },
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
        full_name: full_name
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
        full_name: user.full_name || ''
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
      ) VALUES (?, ?, ?, ?, ?, 'reported', ?, ?, ?, ?, ?, ?)`,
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
    const { city, category, status } = req.query;
    const connection = await pool.getConnection();

    let query = `SELECT r.*, p.full_name as reporter_name
                 FROM reports r
                 LEFT JOIN profiles p ON r.user_id = p.user_id`;
    let params = [];

    if (city || category || status) {
      query += ' WHERE ';
      const conditions = [];

      if (city) {
        conditions.push('r.city = ?');
        params.push(city);
      }
      if (category) {
        conditions.push('r.category = ?');
        params.push(category);
      }
      if (status) {
        conditions.push('r.status = ?');
        params.push(status);
      }

      query += conditions.join(' AND ');
    }

    query += ' ORDER BY r.created_at DESC';

    const [reports] = await connection.query(query, params);
    await connection.release();

    res.json(reports);

  } catch (error) {
    console.error('Error getting reports:', error);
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
// SIGNALEMENTS - Mettre à jour
// ============================================================
app.put('/reports/:id', authenticateToken, async (req, res) => {
  try {
    const { title, description, status } = req.body;
    const connection = await pool.getConnection();

    // Vérifier que c'est l'auteur ou un admin
    const [reports] = await connection.query(
      'SELECT user_id FROM reports WHERE id = ?',
      [req.params.id]
    );

    if (reports.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Signalement non trouvé' });
    }

    if (reports[0].user_id !== req.user.id) {
      await connection.release();
      return res.status(403).json({ error: 'Non autorisé' });
    }

    await connection.query(
      'UPDATE reports SET title = ?, description = ?, status = ? WHERE id = ?',
      [title, description, status, req.params.id]
    );

    await connection.release();

    res.json({ success: true, message: 'Signalement mis à jour' });

  } catch (error) {
    console.error('Error updating report:', error);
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
    const connection = await pool.getConnection();

    // Vérifier que l'utilisateur est super_admin
    const [roles] = await connection.query(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );

    if (roles.length === 0 || roles[0].role !== 'super_admin') {
      await connection.release();
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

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
    const connection = await pool.getConnection();

    // Vérifier que l'utilisateur est super_admin
    const [roles] = await connection.query(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );

    if (roles.length === 0 || roles[0].role !== 'super_admin') {
      await connection.release();
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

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
    const connection = await pool.getConnection();

    // Vérifier que l'utilisateur est super_admin
    const [roles] = await connection.query(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );

    if (roles.length === 0 || roles[0].role !== 'super_admin') {
      await connection.release();
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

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
    const connection = await pool.getConnection();

    // Vérifier que l'utilisateur est super_admin
    const [roles] = await connection.query(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );

    if (roles.length === 0 || roles[0].role !== 'super_admin') {
      await connection.release();
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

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
// ADMIN - Mettre à jour le statut d'un signalement (Municipal Admin)
// ============================================================
app.put('/admin/reports/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const connection = await pool.getConnection();

    // Vérifier que l'utilisateur est admin
    const [roles] = await connection.query(
      'SELECT role, city FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );

    if (roles.length === 0 || !['municipal_admin', 'super_admin'].includes(roles[0].role)) {
      await connection.release();
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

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
    if (roles[0].role === 'municipal_admin' && roles[0].city !== reports[0].city) {
      await connection.release();
      return res.status(403).json({ error: 'Ce signalement n\'est pas dans votre zone' });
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
    const connection = await pool.getConnection();

    // Vérifier que l'utilisateur est admin
    const [roles] = await connection.query(
      'SELECT role, city FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );

    if (roles.length === 0 || !['municipal_admin', 'super_admin'].includes(roles[0].role)) {
      await connection.release();
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const role = roles[0].role;
    const city = roles[0].city;

    let stats = {};

    if (role === 'super_admin') {
      // Stats globales pour super_admin
      const [[totalReports]] = await connection.query('SELECT COUNT(*) as count FROM reports');
      const [[pendingReports]] = await connection.query('SELECT COUNT(*) as count FROM reports WHERE status = "reported"');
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
      const [[pendingReports]] = await connection.query('SELECT COUNT(*) as count FROM reports WHERE city = ? AND status = "reported"', [city]);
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
    const connection = await pool.getConnection();

    // Vérifier que l'utilisateur est super_admin
    const [roles] = await connection.query(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );

    if (roles.length === 0 || roles[0].role !== 'super_admin') {
      await connection.release();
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
    const connection = await pool.getConnection();

    // Vérifier que l'utilisateur est super_admin
    const [roles] = await connection.query(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );

    if (roles.length === 0 || roles[0].role !== 'super_admin') {
      await connection.release();
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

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
    const connection = await pool.getConnection();

    // Vérifier que l'utilisateur est super_admin
    const [roles] = await connection.query(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );

    if (roles.length === 0 || roles[0].role !== 'super_admin') {
      await connection.release();
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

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
