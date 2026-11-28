-- ============================================================
-- FIX SUPERADMIN ROLE - Corriger les rôles existants
-- ============================================================
-- Exécute cette requête avec MySQL pour corriger le rôle super_admin
-- Remplace 'admin@example.com' par l'email du compte super admin

-- OPTION 1 : Si tu connais l'email du super admin
UPDATE user_roles 
SET role = 'super_admin' 
WHERE user_id = (SELECT id FROM users WHERE email = 'admin@example.com');

-- Vérifier que la mise à jour a fonctionné
SELECT ur.user_id, u.email, ur.role 
FROM user_roles ur
LEFT JOIN users u ON ur.user_id = u.id
WHERE u.email = 'admin@example.com';

-- ============================================================
-- OPTION 2 : Lister tous les rôles pour vérifier l'état
-- ============================================================
SELECT u.id, u.email, ur.role, ur.created_at
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
ORDER BY u.created_at DESC
LIMIT 20;

-- ============================================================
-- OPTION 3 : Corriger TOUS les super admins détectés
-- (Si tu as plusieurs super admin emails)
-- ============================================================
-- UPDATE user_roles 
-- SET role = 'super_admin' 
-- WHERE user_id IN (
--   SELECT id FROM users 
--   WHERE email IN ('admin@example.com', 'autre_admin@example.com')
-- );
