import jwt from 'jsonwebtoken';
import { pool } from '../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-env';

/**
 * ✅ Middleware d'authentification JWT
 * 
 * Valide le Bearer token et ajoute les infos utilisateur à req.user
 * 
 * Utilisation:
 * app.get('/protected-route', authenticateToken, handler)
 */
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Extraire 'token' de 'Bearer token'

  if (!token) {
    console.warn('⚠️ authenticateToken: Pas de token fourni');
    return res.status(401).json({ 
      error: 'Token d\'accès requis',
      code: 'NO_TOKEN',
      help: 'Incluez un Authorization header au format: Authorization: Bearer <token>'
    });
  }

  try {
    // Vérifier et décoder le JWT
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // 🔥 NORMALISATION FORCÉE DU TOKEN — gérer id, userId, _id
    req.user = {
      id: decoded.id || decoded.userId || decoded._id,
      email: decoded.email,
      role: (decoded.role || '').toLowerCase().trim()
    };

    console.log(`✅ Token décodé - req.user = ${JSON.stringify(req.user)}`);

    if (!req.user.id) {
      console.error('❌ ID manquant dans token décodé');
      return res.status(403).json({ 
        error: 'Token invalide: ID manquant',
        code: 'INVALID_TOKEN'
      });
    }
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(403).json({ 
        error: 'Token expiré',
        code: 'TOKEN_EXPIRED',
        expiredAt: error.expiredAt
      });
    }
    
    console.error('❌ Erreur JWT:', error.message);
    return res.status(403).json({ 
      error: 'Token invalide ou expiré',
      code: 'INVALID_TOKEN'
    });
  }
};

/**
 * 🔐 Middleware : Vérifier le rôle utilisateur dans la DB
 * 
 * Valide que l'utilisateur a un des rôles autorisés
 * Récupère aussi les infos additionnelles du rôle (ex: city pour municipal_admin)
 * 
 * Utilisation:
 * app.get('/admin-route', authenticateToken, authorize('municipal_admin', 'super_admin'), handler)
 */
export const authorize = (...allowedRoles) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentification requise',
        code: 'NOT_AUTHENTICATED'
      });
    }

    try {
      const connection = await pool.getConnection();

      try {
        console.log(`🔍 DEBUG authorize - Checking user ${req.user.id} for roles [${allowedRoles.join(', ')}]`);

        // Récupérer le rôle depuis la DB
        const [userRoles] = await connection.query(
          'SELECT role, city FROM user_roles WHERE user_id = ? LIMIT 1',
          [req.user.id]
        );

        if (!userRoles.length) {
          console.error(`❌ Aucun rôle trouvé en DB pour user_id = ${req.user.id}`);
          return res.status(403).json({ 
            error: 'Aucun rôle assigné',
            code: 'NO_ROLE',
            userId: req.user.id
          });
        }

        const userRole = (userRoles[0].role || '').toLowerCase().trim();
        const userCity = userRoles[0].city;
        
        // Normaliser les rôles autorisés
        const normalized = allowedRoles.map(r => r.toLowerCase().trim());

        console.log(`🔍 USER_ROLE="${userRole}", ALLOWED=[${normalized.join(', ')}]`);

        // Vérifier si l'utilisateur a un des rôles autorisés
        if (!normalized.includes(userRole)) {
          console.warn(`⚠️ Accès refusé - Rôle "${userRole}" non autorisé pour roles [${allowedRoles.join(', ')}]`);
          return res.status(403).json({ 
            error: 'Accès non autorisé',
            code: 'INSUFFICIENT_ROLE',
            required: allowedRoles,
            current: userRole
          });
        }

        // Ajouter les infos à req.user
        req.user.role = userRole;
        req.user.city = userCity;

        console.log(`✅ Autorisation accordée - Rôle: ${userRole}`);
        next();
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('❌ Erreur dans le middleware authorize:', error);
      res.status(500).json({ 
        error: 'Erreur serveur lors de la vérification des permissions',
        code: 'AUTH_ERROR',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  };
};

/**
 * 🏙️ Middleware : Vérifier que l'utilisateur est municipal_admin
 * 
 * Raccourci pour authorize('municipal_admin')
 * 
 * Utilisation:
 * app.get('/municipal-route', authenticateToken, requireMunicipalAdmin, handler)
 */
export const requireMunicipalAdmin = authorize('municipal_admin');

/**
 * 📊 Middleware : Vérifier que l'utilisateur est super_admin
 * 
 * Raccourci pour authorize('super_admin')
 * 
 * Utilisation:
 * app.get('/super-admin-route', authenticateToken, requireSuperAdmin, handler)
 */
export const requireSuperAdmin = authorize('super_admin');

/**
 * 👤 Middleware : Vérifier que l'utilisateur est citizen (citoyen)
 * 
 * Raccourci pour authorize('citizen')
 * 
 * Utilisation:
 * app.get('/citizen-route', authenticateToken, requireCitizen, handler)
 */
export const requireCitizen = authorize('citizen');
