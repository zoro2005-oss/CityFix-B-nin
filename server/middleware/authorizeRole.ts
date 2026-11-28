// Middleware pour vérifier les rôles des utilisateurs
import { pool } from '../config/database.js';

/**
 * Middleware d'autorisation par rôle
 * @param {...string} allowedRoles - Rôles autorisés (ex: 'citizen', 'municipal_admin', 'super_admin')
 * @returns {Function} Middleware Express
 */
export function authorizeRole(...allowedRoles: string[]) {
  return async (req: any, res: any, next: Function) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentification requise' 
      });
    }

    try {
      const connection = await pool.getConnection();
      
      try {
        // Récupérer les rôles de l'utilisateur depuis la DB
        const [rows] = await connection.query(
          'SELECT role FROM user_roles WHERE user_id = ?',
          [req.user.id]
        );

        const userRoles = (rows as any[]).map((r: any) => r.role);
        
        // Vérifier si l'utilisateur a au moins un des rôles autorisés
        const hasAccess = allowedRoles.some(role => userRoles.includes(role));

        if (!hasAccess) {
          return res.status(403).json({ 
            error: 'Accès non autorisé',
            required: allowedRoles,
            current: userRoles
          });
        }

        // Attacher les rôles à l'objet user pour utilisation ultérieure
        req.user.roles = userRoles;
        
        next();
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('Error in authorizeRole middleware:', error);
      res.status(500).json({ 
        error: 'Erreur serveur lors de la vérification des permissions' 
      });
    }
  };
}

/**
 * Middleware helper pour vérifier un rôle spécifique
 * Usage: app.get('/admin', requireAdmin(), handler)
 */
export const requireAdmin = () => authorizeRole('municipal_admin', 'super_admin');
export const requireSuperAdmin = () => authorizeRole('super_admin');
export const requireCitizen = () => authorizeRole('citizen');
