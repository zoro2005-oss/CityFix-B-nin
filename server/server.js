import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ðŸ“ Import des routes modulaires
import dashboardRouter from './routes/dashboard.js';
import { initializeStorage, saveFile } from './lib/storage/index.js';
import emailService from './services/emailService.js';
import { httpsRedirect, securityHeaders, createRateLimit, honeypotGuard } from './middleware/security.js';

dotenv.config();

const app = express();

app.set('trust proxy', 1);

// Middleware de sécurité (HTTPS, en-têtes, CORS restreint)
app.use(httpsRedirect);
app.use(securityHeaders);
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors(allowedOrigins.length ? { origin: allowedOrigins } : { origin: true }));
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true, limit: '12mb' }));

const authRateLimit = createRateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'Trop de tentatives, réessayez plus tard' });
const writeRateLimit = createRateLimit({ windowMs: 10 * 60 * 1000, max: 30 });

// Configuration de Multer pour FormData
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
});

await initializeStorage();

// JWT Secret : jamais de valeur par défaut en production
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET est requis (définissez-le dans server/.env)');
}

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
// ENREGISTREMENT DES ROUTES MODULAIRES
// ============================================================
app.use('/dashboard', dashboardRouter);

// ============================================================
// ROUTES PUBLIQUES
// ============================================================

app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res) => res.setHeader('Cache-Control', 'public, max-age=86400'),
}));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Backend is running âœ…' });
});

// ============================================================
// AUTHENTIFICATION - INSCRIPTION
// ============================================================
app.post('/auth/signup', authRateLimit, honeypotGuard, async (req, res) => {
  try {
    const { email, password, full_name } = req.body;

    // Validation
    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Email, password et full_name requis' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password doit Ãªtre au moins 6 caractÃ¨res' });
    }

    const connection = await pool.getConnection();

    // VÃ©rifier si l'email existe dÃ©jÃ 
    const [existingUser] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      await connection.release();
      return res.status(400).json({ error: 'Email dÃ©jÃ  utilisÃ©' });
    }

    // Hash le password
    const hashedPassword = await bcrypt.hash(password, 10);

    // CrÃ©er l'utilisateur
    const userId = uuidv4();
    await connection.query(
      'INSERT INTO users (id, email, password_hash, email_verified, is_active) VALUES (?, ?, ?, TRUE, TRUE)',
      [userId, email, hashedPassword]
    );

    // CrÃ©er le profil
    const profileId = uuidv4();
    await connection.query(
      'INSERT INTO profiles (id, user_id, full_name) VALUES (?, ?, ?)',
      [profileId, userId, full_name]
    );

    // Assigner le rÃ´le citizen
    const roleId = uuidv4();
    await connection.query(
      'INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)',
      [roleId, userId, 'citizen']
    );

    // CrÃ©er un JWT token (AVEC ROLE INCLUS!)
    const token = jwt.sign(
      { 
        id: userId, 
        email: email,
        role: 'citizen'  // âœ… IMPORTANT: inclure le rÃ´le dans le JWT
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    await connection.release();

    // Envoyer l'email de bienvenue avec les identifiants
    try {
      const prenom = full_name ? full_name.split(' ')[0] : '';
      const nom = full_name ? full_name.split(' ').slice(1).join(' ') : '';
      await emailService.sendCitizenWelcome({
        to: email,
        prenom,
        nom,
        email,
        password,
      });
      console.log('✅ Email de bienvenue envoyé à:', email);
    } catch (emailError) {
      console.error('⚠️ Email de bienvenue non envoyé:', emailError.message);
      // On ne bloque pas l'inscription si l'email échoue
    }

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
app.post('/auth/signin', authRateLimit, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et password requis' });
    }

    const connection = await pool.getConnection();

    // RequÃªte optimisÃ©e avec JOINs pour rÃ©cupÃ©rer user, role, city et category en une seule requÃªte
    const [results] = await connection.query(
      `SELECT 
        u.id, 
        u.email, 
        u.password_hash, 
        p.full_name,
        p.phone,
        p.avatar_url,
        ur.role,
        ur.city,
        dr.category
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      LEFT JOIN director_requests dr ON u.id = dr.user_id AND dr.status = 'approved'
      WHERE u.email = ?
      LIMIT 1`,
      [email]
    );

    if (results.length === 0) {
      await connection.release();
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const userData = results[0];

    // VÃ©rifier le password
    const validPassword = await bcrypt.compare(password, userData.password_hash);

    if (!validPassword) {
      await connection.release();
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const [rejectedRequests] = await connection.query(
      `SELECT status, rejection_reason FROM director_requests
       WHERE user_id = ? AND status = 'rejected' LIMIT 1`,
      [userData.id]
    );

    if (rejectedRequests.length > 0) {
      await connection.release();
      return res.status(403).json({
        error: 'Votre demande a Ã©tÃ© rejetÃ©e',
        code: 'DIRECTOR_REJECTED',
        rejection_reason: rejectedRequests[0].rejection_reason,
      });
    }

    const userRole = userData.role || 'citizen';

    console.log(`ðŸ” LOGIN DEBUG - user: ${userData.email}, role: ${userRole}`);

    // ðŸ”¥ SI le rÃ´le est NULL en base, ON INSÃˆRE LA LIGNE
    if (!userData.role && userData.id) {
      try {
        const roleId = uuidv4();
        await connection.query(
          'INSERT IGNORE INTO user_roles (id, user_id, role) VALUES (?, ?, ?)',
          [roleId, userData.id, 'citizen']
        );
        console.log(`âœ… RÃ´le 'citizen' crÃ©Ã© pour user ${userData.id}`);
      } catch (err) {
        console.warn(`âš ï¸ Impossible d'insÃ©rer le rÃ´le pour user ${userData.id}:`, err.message);
      }
    }

    // CrÃ©er un JWT token avec le role inclus
    const token = jwt.sign(
      { id: userData.id, email: userData.email, role: userRole },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log(`âœ… JWT crÃ©Ã© avec role: ${userRole}`);

    await connection.release();

    console.log(`ðŸ“¨ RÃ©ponse login: role=${userRole}, user_id=${userData.id}`);

    // Inclure toutes les infos dans la rÃ©ponse JSON
    res.json({
      success: true,
      message: 'Connexion rÃ©ussie',
      role: userRole,
      token: token,
      user: {
        id: userData.id,
        email: userData.email,
        full_name: userData.full_name || '',
        phone: userData.phone || '',
        avatar_url: userData.avatar_url || '',
        role: userRole,
        city: userData.city || null,
        category: userData.category || null
      }
    });

  } catch (error) {
    console.error('Error signin:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// UTILISATEURS - RÃ©cupÃ©rer le profil courant
// ============================================================
app.post('/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Mot de passe actuel et nouveau mot de passe requis' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 8 caractères' });
    }

    const connection = await pool.getConnection();
    const [users] = await connection.query(
      'SELECT password_hash FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    const validPassword = await bcrypt.compare(currentPassword, users[0].password_hash);
    if (!validPassword) {
      await connection.release();
      return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await connection.query(
      'UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?',
      [hashedPassword, req.user.id]
    );
    await connection.release();

    res.json({ success: true, message: 'Mot de passe mis à jour' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/users/profile', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();

    // RÃ©cupÃ©rer les infos de base
    const [users] = await connection.query(
      `SELECT u.id, u.email, p.full_name, p.phone, p.city, p.avatar_url
       FROM users u
       LEFT JOIN profiles p ON u.id = p.user_id
       WHERE u.id = ?`,
      [req.user.id]
    );

    if (users.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Utilisateur non trouvÃ©' });
    }

    // RÃ©cupÃ©rer TOUS les rÃ´les de l'utilisateur
    const [roles] = await connection.query(
      `SELECT role, city FROM user_roles WHERE user_id = ?`,
      [req.user.id]
    );

    // RÃ©cupÃ©rer la catÃ©gorie si l'utilisateur est admin municipal
    let category = null;
    const [directorData] = await connection.query(
      `SELECT category FROM director_requests WHERE user_id = ? AND status = 'approved' LIMIT 1`,
      [req.user.id]
    );
    if (directorData.length > 0) {
      category = directorData[0].category;
    }

    await connection.release();

    const user = users[0];
    
    // Ajouter les rÃ´les et catÃ©gorie Ã  la rÃ©ponse
    res.json({
      ...user,
      category: category,
      roles: roles || [] // Tableau des rÃ´les
    });

  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// UTILISATEURS - Mettre Ã  jour le profil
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

    res.json({ success: true, message: 'Profil mis Ã  jour' });

  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENTS - CrÃ©er
// ============================================================
app.post('/reports', authenticateToken, upload.fields([{ name: 'image_url' }, { name: 'audio_url' }]), writeRateLimit, honeypotGuard, async (req, res) => {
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

    if (String(title).length > 120 || String(description).length > 3000) {
      return res.status(400).json({ error: 'Titre ou description trop long' });
    }

    if (/https?:\/\//i.test(String(title)) || /https?:\/\//i.test(String(description))) {
      return res.status(400).json({ error: 'Les liens ne sont pas autorisés dans les signalements' });
    }

    const connection = await pool.getConnection();
    const reportId = uuidv4();

    // Stocker les fichiers uploadÃ©s sur disque si prÃ©sents
    let imageDataUrl = image_url;
    let audioDataUrl = audio_url;

    if (req.files.image_url?.[0]) {
      imageDataUrl = await saveFile(req.files.image_url[0]);
    }

    if (req.files.audio_url?.[0]) {
      audioDataUrl = await saveFile(req.files.audio_url[0]);
    }

    await connection.query(
      `INSERT INTO reports (
        id, user_id, title, description, category, status,
        address, city, latitude, longitude, image_url, audio_url
      ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`,
      [reportId, req.user.id, title, description, category, address, city, latitude, longitude, imageDataUrl, audioDataUrl]
    );

    // RÃ©cupÃ©rer le signalement crÃ©Ã©
    const [reports] = await connection.query(
      'SELECT * FROM reports WHERE id = ?',
      [reportId]
    );

    await connection.release();

    res.status(201).json({
      success: true,
      message: 'Signalement crÃ©Ã©',
      report: reports[0]
    });

  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENTS - RÃ©cupÃ©rer tous
// ============================================================
app.get('/reports', async (req, res) => {
  try {
    const { status, city } = req.query;
    
    let sql = `SELECT r.*, 
                 p.full_name as reporter_name,
                 COUNT(v.id) as votes_count
               FROM reports r
               LEFT JOIN profiles p ON r.user_id = p.user_id
               LEFT JOIN votes v ON v.report_id = r.id
               WHERE 1=1`;
    const params = [];

    // ðŸ”¥ FILTRE PAR STATUT (si fourni)
    if (status) {
      sql += ` AND r.status = ?`;
      params.push(status);
    }

    // ðŸ”¥ FILTRE PAR VILLE (si fourni)
    if (city) {
      sql += ` AND r.city = ?`;
      params.push(city);
    }

    sql += ` GROUP BY r.id ORDER BY r.created_at DESC`;

    console.log("ðŸ“‹ GET /reports - Filtres:", { status, city });
    console.log("ðŸ” SQL:", sql);

    const [rows] = await pool.query(sql, params);
    console.log("ðŸ”¥ REPORTS RESULT:", rows.length);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

// ============================================================
// SIGNALEMENTS - Mes signalements (utilisateur connectÃ©)
// Retourne TOUS les statuts pour le citoyen connectÃ©
// IMPORTANT: Cette route DOIT Ãªtre avant /reports/:id
// ============================================================
app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  try {
    console.log('GET /reports/my-reports - User ID:', req.user.id);
    
    const connection = await pool.getConnection();

    // RÃ©cupÃ©rer tous les signalements de l'utilisateur connectÃ©
    // sans filtrage de statut (inclut pending, rejected, etc.)
    const [reports] = await connection.query(
      `SELECT r.*, p.full_name as reporter_name,
              COUNT(v.id) as votes_count
       FROM reports r
       LEFT JOIN profiles p ON r.user_id = p.user_id
       LEFT JOIN votes v ON v.report_id = r.id
       WHERE r.user_id = ?
       GROUP BY r.id
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    await connection.release();

    console.log('GET /reports/my-reports - TrouvÃ©:', reports.length, 'signalements');

    res.json(reports);

  } catch (error) {
    console.error('Error getting my reports:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENTS - RÃ©cupÃ©rer par ID
// ============================================================
app.get('/reports/:id', async (req, res) => {
  try {
    const connection = await pool.getConnection();

    const [reports] = await connection.query(
      `SELECT r.*, p.full_name as reporter_name,
              COUNT(v.id) as votes_count
       FROM reports r
       LEFT JOIN profiles p ON r.user_id = p.user_id
       LEFT JOIN votes v ON v.report_id = r.id
       WHERE r.id = ?
       GROUP BY r.id`,
      [req.params.id]
    );

    await connection.release();

    if (reports.length === 0) {
      return res.status(404).json({ error: 'Signalement non trouvÃ©' });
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

    // Envoyer un email de confirmation au citoyen
    try {
      const [citizenRows] = await pool.query(
        `SELECT u.email, p.full_name
         FROM reports r
         INNER JOIN users u ON r.user_id = u.id
         LEFT JOIN profiles p ON r.user_id = p.user_id
         WHERE r.id = ?`,
        [id]
      );

      const [reportRows] = await pool.query(
        `SELECT title, city FROM reports WHERE id = ?`,
        [id]
      );

      const citoyen = citizenRows[0];
      const signalement = reportRows[0];
      const prenom = citoyen?.full_name ? citoyen.full_name.split(' ')[0] : '';

      if (citoyen?.email && signalement) {
        await emailService.sendSignalementValide({
          to: citoyen.email,
          prenom,
          titreSignalement: signalement.title,
          ville: signalement.city,
        });
      }
    } catch (emailError) {
      console.error('Email validation signalement non envoyé:', emailError);
    }

    console.log('âœ… Signalement validÃ©:', id);
    res.json({ message: 'Signalement validÃ©' });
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

    console.log('ðŸ”´ REJECT ID:', id);
    console.log('ðŸ“ REASON:', rejection_reason);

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

    console.log('âœ… SQL RESULT:', result);

    if (result.affectedRows === 0) {
      console.log('âŒ No rows affected - Report not found');
      return res.status(404).json({
        message: 'Signalement introuvable ou non modifiÃ©'
      });
    }

    try {
      const [citizenRows] = await pool.query(
        `SELECT u.email, p.full_name
         FROM reports r
         INNER JOIN users u ON r.user_id = u.id
         LEFT JOIN profiles p ON r.user_id = p.user_id
         WHERE r.id = ?`,
        [id]
      );

      const [reportRows] = await pool.query(
        `SELECT title, city
         FROM reports
         WHERE id = ?`,
        [id]
      );

      const citoyen = citizenRows[0];
      const signalement = reportRows[0];

      console.log('📧 EMAIL REJET DEBUG:');
      console.log('  citoyen:', citoyen);
      console.log('  signalement:', signalement);
      console.log('  rejection_reason:', req.body.rejection_reason);

      const prenom = citoyen?.full_name ? citoyen.full_name.split(' ')[0] : '';

      if (citoyen?.email && signalement) {
        console.log('📤 Envoi email rejet à:', citoyen.email);
        await emailService.sendSignalementRejete({
          to: citoyen.email,
          prenom,
          titreSignalement: signalement.title,
          raisonRejet: req.body.rejection_reason,
          ville: signalement.city,
          reportId: id,
        });
        console.log('✅ Email rejet envoyé avec succès');
      } else {
        console.log('❌ Email non envoyé - citoyen.email:', citoyen?.email, '- signalement:', !!signalement);
      }
    } catch (emailError) {
      console.error('❌ ERREUR EMAIL REJET SIGNALEMENT:', emailError);
      console.error('❌ Stack:', emailError.stack);
    }

    console.log('âŒ Signalement rejetÃ©:', id, 'Motif:', rejection_reason);
    
    return res.json({
      message: 'Rejet effectuÃ© avec succÃ¨s',
      rejection_reason
    });

  } catch (err) {
    console.error('ðŸ”´ REJECT ERROR:', err);

    return res.status(500).json({
      message: 'Ã‰chec du rejet',
      error: err.message
    });
  }
});

// ============================================================
// SIGNALEMENTS - Mettre Ã  jour (Ã‰dition complÃ¨te)
// ============================================================
app.put('/reports/:id', authenticateToken, upload.fields([{ name: 'image_url' }, { name: 'audio_url' }]), async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    console.log('ðŸ”„ PUT /reports/:id - START');
    console.log('ðŸ“¥ ID:', req.params.id);
    console.log('ðŸ“¥ Body:', req.body);
    console.log('ðŸ“¥ Headers:', req.headers['content-type']);
    
    // VÃ©rifier que c'est l'auteur ou un admin
    const [reports] = await connection.query(
      'SELECT user_id, status FROM reports WHERE id = ?',
      [req.params.id]
    );

    if (reports.length === 0) {
      await connection.release();
      console.error('âŒ Report not found:', req.params.id);
      return res.status(404).json({ error: 'Signalement non trouvÃ©' });
    }

    if (reports[0].user_id !== req.user.id && req.user.role !== 'super_admin') {
      await connection.release();
      console.error('âŒ Unauthorized:', req.user.id, 'vs', reports[0].user_id);
      return res.status(403).json({ error: 'Non autorisÃ©' });
    }

    // Extraire les donnÃ©es du body
    const { 
      title, 
      description, 
      category, 
      city, 
      address,
      latitude,
      longitude
    } = req.body;

    console.log('ðŸ“ Extracted fields:', { title, description, category, city, address, latitude, longitude });

    // Si le signalement Ã©tait rejetÃ©, le remettre en attente
    const currentStatus = reports[0].status;
    const newStatus = currentStatus === 'rejected' ? 'pending' : currentStatus;
    
    console.log('ðŸ”„ Status change:', currentStatus, 'â†’', newStatus);

    // Construire la requÃªte UPDATE dynamique
    const updateFields = [];
    const updateValues = [];

    // GÃ©rer les nouveaux fichiers si prÃ©sents
    if (req.files?.image_url?.[0]) {
      const newImagePath = await saveFile(req.files.image_url[0]);
      updateFields.push('image_url = ?');
      updateValues.push(newImagePath);
    }

    if (req.files?.audio_url?.[0]) {
      const newAudioPath = await saveFile(req.files.audio_url[0]);
      updateFields.push('audio_url = ?');
      updateValues.push(newAudioPath);
    }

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

    // Toujours mettre Ã  jour le statut (surtout si rejetÃ© â†’ pending)
    updateFields.push('status = ?');
    updateValues.push(newStatus);

    // Si le signalement Ã©tait rejetÃ©, effacer le motif de rejet
    if (currentStatus === 'rejected') {
      updateFields.push('rejection_reason = NULL');
    }

    // Ajouter updated_at
    updateFields.push('updated_at = NOW()');

    // Ajouter l'ID Ã  la fin
    updateValues.push(req.params.id);

    // Construire la requÃªte SQL
    const sql = `UPDATE reports SET ${updateFields.join(', ')} WHERE id = ?`;
    
    console.log('ðŸ”„ UPDATE SQL:', sql);
    console.log('ðŸ“ Update values:', updateValues);

    const [result] = await connection.execute(sql, updateValues);

    console.log('ðŸ“Š Result:', { affectedRows: result.affectedRows, changedRows: result.changedRows });

    await connection.release();

    if (result.affectedRows === 0) {
      console.log('âŒ No rows affected - Update failed');
      return res.status(404).json({
        error: 'Signalement introuvable ou non modifiÃ©',
        details: { affectedRows: result.affectedRows, id: req.params.id }
      });
    }

    console.log('âœ… Signalement mis Ã  jour avec succÃ¨s:', req.params.id, 'Nouveau statut:', newStatus);
    
    res.json({ 
      success: true, 
      message: 'Signalement mis Ã  jour avec succÃ¨s',
      id: req.params.id,
      status: newStatus,
      affectedRows: result.affectedRows
    });

  } catch (error) {
    console.error('âŒ Error updating report:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// COMMENTAIRES - CrÃ©er
// ============================================================
app.post('/reports/:report_id/comments', authenticateToken, writeRateLimit, honeypotGuard, async (req, res) => {
  try {
    const { content } = req.body;
    const { report_id } = req.params;
    const cleanContent = typeof content === 'string' ? content.trim() : '';

    if (!cleanContent || cleanContent.length > 1000) {
      return res.status(400).json({ error: 'Commentaire vide ou trop long (1000 caractères maximum)' });
    }

    if (/https?:\/\//i.test(cleanContent)) {
      return res.status(400).json({ error: 'Les liens ne sont pas autorisés dans les commentaires' });
    }

    const connection = await pool.getConnection();
    const commentId = uuidv4();

    // VÃ©rifier que le signalement existe
    const [reports] = await connection.query(
      'SELECT id FROM reports WHERE id = ?',
      [report_id]
    );

    if (reports.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Signalement non trouvÃ©' });
    }

    // CrÃ©er le commentaire
    await connection.query(
      `INSERT INTO comments (id, report_id, user_id, content, is_admin_comment)
       VALUES (?, ?, ?, ?, FALSE)`,
       [commentId, report_id, req.user.id, cleanContent]
    );

    // Augmenter le compteur
    await connection.query(
      'UPDATE reports SET comments_count = comments_count + 1 WHERE id = ?',
      [report_id]
    );

    // RÃ©cupÃ©rer le commentaire crÃ©Ã©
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
      message: 'Commentaire crÃ©Ã©',
      comment: comments[0]
    });

  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// COMMENTAIRES - RÃ©cupÃ©rer tous pour un signalement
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
// VOTES - VÃ©rifier si l'utilisateur a votÃ©
// ============================================================
app.get('/reports/:id/vote/check', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const connection = await pool.getConnection();

    const [votes] = await connection.query(
      'SELECT id FROM votes WHERE report_id = ? AND user_id = ?',
      [id, userId]
    );

    await connection.release();

    res.json({ hasVoted: votes.length > 0 });

  } catch (error) {
    console.error('Error checking vote:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============================================================
// VOTES - Toggle le vote (ajouter ou retirer)
// ============================================================
app.post('/reports/:id/vote', authenticateToken, writeRateLimit, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const connection = await pool.getConnection();

    // VÃ©rifier que le signalement existe
    const [reports] = await connection.query(
      'SELECT id, votes_count FROM reports WHERE id = ?',
      [id]
    );

    if (reports.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Signalement non trouvÃ©' });
    }

    // VÃ©rifier si l'utilisateur a dÃ©jÃ  votÃ©
    const [existing] = await connection.query(
      'SELECT id FROM votes WHERE report_id = ? AND user_id = ?',
      [id, userId]
    );

    let hasVoted;
    if (existing.length > 0) {
      // Supprimer le vote
      await connection.query(
        'DELETE FROM votes WHERE report_id = ? AND user_id = ?',
        [id, userId]
      );
      hasVoted = false;
    } else {
      // Ajouter le vote avec UUID gÃ©nÃ©rÃ© par MySQL
      await connection.query(
        'INSERT INTO votes (id, report_id, user_id) VALUES (UUID(), ?, ?)',
        [id, userId]
      );
      hasVoted = true;
    }

    // Compter le total de votes pour ce signalement
    const [countResult] = await connection.query(
      'SELECT COUNT(*) as count FROM votes WHERE report_id = ?',
      [id]
    );
    const votesCount = Number(countResult[0].count);

    // Mettre Ã  jour le champ votes_count dans reports
    await connection.query(
      'UPDATE reports SET votes_count = ? WHERE id = ?',
      [votesCount, id]
    );

    await connection.release();

    console.log(`âœ… Vote toggle: report=${id} user=${userId} hasVoted=${hasVoted} total=${votesCount}`);

    res.json({ hasVoted, votesCount });

  } catch (error) {
    console.error('Erreur vote:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Anciennes routes supprimÃ©es et remplacÃ©es par le toggle ci-dessus


// ============================================================
// DIRIGEANTS - Inscription avec demande en attente
// ============================================================
app.post('/auth/director-signup', authRateLimit, honeypotGuard, async (req, res) => {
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

    // ✅ VÉRIFICATION 1: Chercher une demande rejetée avec le même nom/prénom
    const fullName = `${first_name} ${last_name}`;
    const [rejectedByName] = await connection.query(
      `SELECT dr.id, u.email, dr.status
       FROM director_requests dr
       JOIN profiles p ON dr.user_id = p.user_id
       JOIN users u ON dr.user_id = u.id
       WHERE p.full_name = ? AND dr.status = 'rejected'
       LIMIT 1`,
      [fullName]
    );

    if (rejectedByName.length > 0) {
      const rejectedEmail = rejectedByName[0].email;
      
      // Si l'email soumis est DIFFÉRENT de celui rejeté →Email que vous avez utilisé pour votre première demande est différent de celui soumis actuellement. Veuillez utiliser le
      if (rejectedEmail !== email) {
        await connection.release();
        
        // Masquer partiellement l'email pour la sécurité
        const [emailPrefix, emailDomain] = rejectedEmail.split('@');
        const maskedEmail = `${emailPrefix.substring(0, 3)}***@${emailDomain}`;
        
        return res.status(400).json({
          error: 'EMAIL_MISMATCH',
          message: 'Vous devez utiliser l\'email avec lequel vous avez fait votre première demande.',
          emailAttendu: maskedEmail
        });
      }
      // Si l'email est identique → continuer normalement (suppression et recréation)
    }

    // VérIFIER si l'email existe déjà avec un autre statut
    const [existingUser] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      const existingUserId = existingUser[0].id;
      
      // Vérifier si c'est une demande rejetée avec le même email
      const [rejectedByEmail] = await connection.query(
        `SELECT status FROM director_requests 
         WHERE user_id = ? AND status = 'rejected'
         LIMIT 1`,
        [existingUserId]
      );

      if (rejectedByEmail.length === 0) {
        // Email existe mais pas en tant que demande rejetée → erreur
        await connection.release();
        return res.status(400).json({ error: 'Email déjà utilisé' });
      }

      // C'est une résoumission de la même demande rejetée → supprimer et recréer
      await connection.query('DELETE FROM director_requests WHERE user_id = ?', [existingUserId]);
      await connection.query('DELETE FROM user_roles WHERE user_id = ?', [existingUserId]);
      await connection.query('DELETE FROM profiles WHERE user_id = ?', [existingUserId]);
      await connection.query('DELETE FROM users WHERE id = ?', [existingUserId]);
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
    
    try {
      await emailService.sendMunicipalAdminCreated({
        to: email,
        prenom: first_name,
        nom: last_name,
        email,
        password: password,
        ville: commune,
      });
    } catch (emailError) {
      console.error('Email création admin municipal non envoyé:', emailError);
    }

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
        email: email
      }
    });

  } catch (error) {
    console.error('Error director signup:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// VÉRIFICATION EMAIL REJETÉ (Public - sans authentification)
// ============================================================
app.get('/api/verifier-email-rejete', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ error: 'Email requis' });
    }

    const connection = await pool.getConnection();

    // Chercher si cet email existe en base avec statut 'rejeté'
    const [rejectedRequests] = await connection.query(
      `SELECT dr.id, dr.status
       FROM director_requests dr
       JOIN users u ON dr.user_id = u.id
       WHERE u.email = ? AND dr.status = 'rejected'
       LIMIT 1`,
      [email]
    );

    await connection.release();

    res.json({
      existe: rejectedRequests.length > 0
    });

  } catch (error) {
    console.error('Error verifying rejected email:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// DIRIGEANTS - RÃ©cupÃ©rer les demandes (Super Admin)
// ============================================================
app.get('/admin/director-requests', authenticateToken, async (req, res) => {
  try {
    // VÃ©rifier que l'utilisateur est super_admin (rÃ´le depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'AccÃ¨s non autorisÃ©' });
    }

    const connection = await pool.getConnection();

    // RÃ©cupÃ©rer toutes les demandes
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
// DIRIGEANTS - RÃ©cupÃ©rer une demande (Super Admin)
// ============================================================
app.get('/admin/director-requests/:id', authenticateToken, async (req, res) => {
  try {
    // VÃ©rifier que l'utilisateur est super_admin (rÃ´le depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'AccÃ¨s non autorisÃ©' });
    }

    const connection = await pool.getConnection();

    // RÃ©cupÃ©rer la demande avec les infos de l'utilisateur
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
      return res.status(404).json({ error: 'Demande non trouvÃ©e' });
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
    // VÃ©rifier que l'utilisateur est super_admin (rÃ´le depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'AccÃ¨s non autorisÃ©' });
    }

    const connection = await pool.getConnection();

    // RÃ©cupÃ©rer la demande
    const [requests] = await connection.query(
      'SELECT * FROM director_requests WHERE id = ?',
      [req.params.id]
    );

    if (requests.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Demande non trouvÃ©e' });
    }

    const request = requests[0];

    // Mettre Ã  jour le statut de la demande
    await connection.query(
      `UPDATE director_requests 
       SET status = 'approved', reviewed_at = NOW(), reviewed_by = ?
       WHERE id = ?`,
      [req.user.id, req.params.id]
    );

    // Mettre Ã  jour le rÃ´le de l'utilisateur
    await connection.query(
      `UPDATE user_roles SET role = 'municipal_admin', city = ?
       WHERE user_id = ?`,
      [request.commune, request.user_id]
    );

    try {
      const [users] = await connection.query(
        `SELECT u.email, p.full_name
         FROM users u
         LEFT JOIN profiles p ON u.id = p.user_id
         WHERE u.id = ?
         LIMIT 1`,
        [request.user_id]
      );

      const approvedUser = users[0];
      const prenom = approvedUser?.full_name ? approvedUser.full_name.split(' ')[0] : '';

      if (approvedUser?.email) {
        await emailService.sendCompteValide({
          to: approvedUser.email,
          prenom,
        });
      }
    } catch (emailError) {
      console.error('Email compte validÃ© non envoyÃ©:', emailError);
    }

    await connection.release();

    res.json({ success: true, message: 'Demande approuvÃ©e' });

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
    // VÃ©rifier que l'utilisateur est super_admin (rÃ´le depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'AccÃ¨s non autorisÃ©' });
    }

    const { motif } = req.body;
    console.log('ðŸ“ REJECTION REASON:', motif);

    const connection = await pool.getConnection();

    // Mettre Ã  jour le statut de la demande avec le motif du rejet
    await connection.query(
      `UPDATE director_requests 
       SET status = 'rejected', reviewed_at = NOW(), reviewed_by = ?, rejection_reason = ?
       WHERE id = ?`,
      [req.user.id, motif || null, req.params.id]
    );

    try {
      const [users] = await connection.query(
        `SELECT u.email, p.full_name, dr.commune
         FROM users u
         LEFT JOIN profiles p ON u.id = p.user_id
         LEFT JOIN director_requests dr ON dr.user_id = u.id
         WHERE u.id = (SELECT user_id FROM director_requests WHERE id = ?)
         AND dr.id = ?`,
        [req.params.id, req.params.id]
      );

      const directorUser = users[0];
      const prenom = directorUser?.full_name ? directorUser.full_name.split(' ')[0] : '';

      if (directorUser?.email) {
        await emailService.sendSignalementRejete({
          to: directorUser.email,
          prenom,
          titreSignalement: "Votre demande d'agence",
          raisonRejet: motif,
          ville: directorUser.commune,
          type: 'agence',
        });
      }
    } catch (emailError) {
      console.error('Email rejet demande agence non envoyÃ©:', emailError);
    }

    await connection.release();

    console.log('âŒ Director request rejetÃ©e:', req.params.id, 'Motif:', motif);

    res.json({ success: true, message: 'Demande rejetÃ©e avec motif' });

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

    console.log('ðŸ” PUT /reports/:id/claim - User ID:', req.user.id);

    // 1ï¸âƒ£ RÃ©cupÃ©rer le signalement
    const [reports] = await connection.query(
      'SELECT assigned_to, status, city FROM reports WHERE id = ?',
      [reportId]
    );

    if (reports.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Signalement introuvable' });
    }

    const report = reports[0];
    console.log('ðŸ“‹ Report found - assigned_to:', report.assigned_to, 'status:', report.status);

    // 2ï¸âƒ£ Bloquer si dÃ©jÃ  pris en charge
    if (report.assigned_to !== null) {
      await connection.release();
      console.log('âŒ DÃ©jÃ  pris par:', report.assigned_to);
      return res.status(400).json({
        error: 'Signalement dÃ©jÃ  pris en charge par un autre administrateur'
      });
    }

    // 3ï¸âƒ£ VÃ©rifier que c'est dans sa zone (double check sÃ©curitÃ©)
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

    // 4ï¸âƒ£ Assigner Ã  l'admin connectÃ© et mettre statut en cours
    await connection.query(
      `UPDATE reports 
       SET assigned_to = ?, status = 'in_progress', updated_at = NOW()
       WHERE id = ?`,
      [req.user.id, reportId]
    );

    await connection.release();

    console.log('âœ… Signalement pris en charge par:', req.user.id);
    res.json({
      success: true,
      message: 'Signalement pris en charge avec succÃ¨s',
      status: 'in_progress'
    });

  } catch (error) {
    console.error('âŒ Error claiming report:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// ADMIN - Mettre Ã  jour le statut d'un signalement (Municipal Admin)
// ============================================================
app.put('/admin/reports/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;

    // VÃ©rifier que l'utilisateur est admin (rÃ´le depuis le JWT token)
    const userRole = req.user.role;
    
    if (!userRole || !['municipal_admin', 'super_admin'].includes(userRole)) {
      return res.status(403).json({ error: 'AccÃ¨s non autorisÃ©' });
    }

    const connection = await pool.getConnection();

    // RÃ©cupÃ©rer le signalement
    const [reports] = await connection.query(
      'SELECT * FROM reports WHERE id = ?',
      [req.params.id]
    );

    if (reports.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Signalement non trouvÃ©' });
    }

    // Pour municipal_admin, vÃ©rifier que c'est dans sa ville
    if (userRole === 'municipal_admin') {
      const [roleData] = await connection.query(
        'SELECT city FROM user_roles WHERE user_id = ? AND role = ? LIMIT 1',
        [req.user.id, 'municipal_admin']
      );
      
      if (roleData.length > 0 && roleData[0].city !== reports[0].city) {
        await connection.release();
        return res.status(403).json({ error: 'Ce signalement n\'est pas dans votre zone' });
      }

      const assignedTo = reports[0].assigned_to;
      if (status === 'in_progress' && assignedTo && String(assignedTo) !== String(req.user.id)) {
        await connection.release();
        return res.status(409).json({
          error: 'Ce signalement a dÃ©jÃ  Ã©tÃ© pris en charge par un autre admin',
          code: 'ALREADY_CLAIMED',
        });
      }

      if (status === 'resolved' && assignedTo && String(assignedTo) !== String(req.user.id)) {
        await connection.release();
        return res.status(403).json({
          error: 'Seul l\'admin qui a pris en charge peut rÃ©soudre',
          code: 'NOT_OWNER',
        });
      }
    }

    // Mettre Ã  jour le statut
    await connection.query(
      'UPDATE reports SET status = ?, assigned_to = ? WHERE id = ?',
      [status, req.user.id, req.params.id]
    );

    await connection.release();

    res.json({ success: true, message: 'Statut mis Ã  jour' });

  } catch (error) {
    console.error('Error updating report status:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// ADMIN - RÃ©cupÃ©rer les statistiques (Admin)
// ============================================================
app.get('/admin/stats', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [roleRows] = await connection.query(
      'SELECT role FROM user_roles WHERE user_id = ? LIMIT 1',
      [req.user.id]
    );
    const userRole = roleRows[0]?.role || req.user.role;

    if (!userRole || !['municipal_admin', 'super_admin'].includes(userRole)) {
      await connection.release();
      return res.status(403).json({ error: 'AccÃ¨s non autorisÃ©' });
    }
    const role = userRole;

    // RÃ©cupÃ©rer la ville si municipal_admin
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
    // VÃ©rifier que l'utilisateur est super_admin (rÃ´le depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'AccÃ¨s non autorisÃ©' });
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
    
    // Formater les rÃ©sultats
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
// ADMIN - RÃ©cupÃ©rer les utilisateurs (Super Admin)
// ============================================================
app.get('/admin/users', authenticateToken, async (req, res) => {
  try {
    // VÃ©rifier que l'utilisateur est super_admin (rÃ´le depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'AccÃ¨s non autorisÃ©' });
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
// ADMIN - DÃ©sactiver un utilisateur (Super Admin)
// ============================================================
app.put('/admin/users/:id/deactivate', authenticateToken, async (req, res) => {
  try {
    // VÃ©rifier que l'utilisateur est super_admin (rÃ´le depuis le JWT token)
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'AccÃ¨s non autorisÃ©' });
    }

    const connection = await pool.getConnection();

    await connection.query(
      'UPDATE users SET is_active = FALSE WHERE id = ?',
      [req.params.id]
    );

    await connection.release();

    res.json({ success: true, message: 'Utilisateur dÃ©sactivÃ©' });

  } catch (error) {
    console.error('Error deactivating user:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// VÃ©rifier le statut de demande du dirigeant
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
  
  // GÃ©rer les autres erreurs
  res.status(500).json({
    error: "Erreur serveur"
  });
});

// ============================================================
// DÃ©marrer le serveur
// ============================================================
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`ðŸš€ Backend MySQL is running on http://localhost:${PORT}`);
  console.log(`ðŸ“Š MySQL: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
  console.log(`ðŸ” Authentication: JWT enabled`);
});
