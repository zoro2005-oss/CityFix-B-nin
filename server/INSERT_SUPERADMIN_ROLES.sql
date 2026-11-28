-- ⚠️  SCRIPT D'INSERTION SUPER ADMIN DANS user_roles
-- À exécuter si le super admin existe dans 'users' mais pas dans 'user_roles'

-- Option 1: Insert par email (remplace ton_email@example.com)
INSERT IGNORE INTO user_roles (id, user_id, role, created_at)
SELECT UUID(), u.id, 'super_admin', NOW()
FROM users u
WHERE u.email = 'ton_email@example.com'
AND u.id NOT IN (SELECT user_id FROM user_roles WHERE role = 'super_admin');

-- Option 2: Insert TOUS les utilisateurs sans rôle en tant que 'citizen'
INSERT IGNORE INTO user_roles (id, user_id, role, created_at)
SELECT UUID(), u.id, 'citizen', NOW()
FROM users u
WHERE u.id NOT IN (SELECT user_id FROM user_roles);

-- Vérifier les rôles assignés
SELECT u.id, u.email, ur.role, ur.city
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
ORDER BY u.created_at DESC;
