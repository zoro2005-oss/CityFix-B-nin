-- ============================================
-- CRÉER LE SUPER ADMIN (chery@gmail.com)
-- ============================================
-- Exécuter ce fichier dans ta base de données MySQL/MariaDB
-- ============================================

-- Étape 1 : Vérifier si l'utilisateur existe déjà
-- Si oui, on le met à jour, sinon on le crée

-- D'abord, cherchons l'ID de chery@gmail.com
SET @user_id = (SELECT id FROM users WHERE email = 'chery@gmail.com');

-- Si l'utilisateur n'existe pas, on le crée
INSERT INTO users (id, email, password_hash, created_at, updated_at, is_active, email_verified)
SELECT 
    UUID(),
    'chery@gmail.com',
    '$2a$10$gQv53aSgJJi.Rd/Y7FT6.OJBFwg6EmMgmQc8XAahEzUnAoNpCtcV.', -- Mot de passe: 'admin123' (à changer après)
    NOW(),
    NOW(),
    TRUE,
    TRUE
WHERE @user_id IS NULL;

-- Récupérer l'ID (qu'il soit nouveau ou existant)
SET @user_id = COALESCE(@user_id, (SELECT id FROM users WHERE email = 'chery@gmail.com'));

-- Étape 2 : Ajouter le rôle super_admin
INSERT INTO user_roles (id, user_id, role, city, created_at)
VALUES (
    UUID(),
    @user_id,
    'super_admin',
    NULL,
    NOW()
) ON DUPLICATE KEY UPDATE role = 'super_admin';

-- ============================================
-- VÉRIFICATION
-- ============================================
-- Exécute cette requête pour vérifier :
-- SELECT u.email, ur.role FROM users u 
-- JOIN user_roles ur ON u.id = ur.user_id 
-- WHERE u.email = 'chery@gmail.com';
-- ============================================