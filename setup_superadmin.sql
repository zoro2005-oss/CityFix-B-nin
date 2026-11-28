-- ============================================
-- CONFIGURATION DU SUPER ADMIN
-- Email: chery@gmail.com
-- ============================================
-- Ce fichier contient les commandes SQL pour configurer
-- le compte super_admin dans ta base de données
-- ============================================

-- ÉTAPE 1 : Vérifie si l'utilisateur existe déjà
SELECT id, email FROM users WHERE email = 'chery@gmail.com';

-- ÉTAPE 2 : Si l'utilisateur n'existe pas, crée-le
-- IMPORTANT : Change le mot de passe après la première connexion !
INSERT INTO users (id, email, password_hash, created_at, updated_at, is_active, email_verified)
VALUES (
    UUID(),
    'chery@gmail.com',
    '$2a$10$gQv53aSgJJi.Rd/Y7FT6.OJBFwg6EmMgmQc8XAahEzUnAoNpCtcV.',
    NOW(),
    NOW(),
    TRUE,
    TRUE
);

-- ÉTAPE 3 : Ajoute le rôle super_admin
-- Trouve d'abord l'ID de l'utilisateur
SET @user_id = (SELECT id FROM users WHERE email = 'chery@gmail.com');

-- Ajoute le rôle
INSERT INTO user_roles (id, user_id, role, city, created_at)
VALUES (
    UUID(),
    @user_id,
    'super_admin',
    NULL,
    NOW()
);

-- ÉTAPE 4 : VÉRIFICATION
-- Exécute cette requête pour confirmer que tout est correct
SELECT 
    u.id,
    u.email,
    u.is_active,
    ur.role,
    ur.city,
    u.created_at
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
WHERE u.email = 'chery@gmail.com';

-- ============================================
-- RÉSULTAT ATTENDU :
-- id | email | is_active | role | city | created_at
-- xxx | chery@gmail.com | 1 | super_admin | NULL | date
-- ============================================

-- ============================================
-- MOT DE PASSE TEMPORAIRE : admin123
-- ============================================
-- N'oublie pas de le changer après la première connexion !
-- ============================================
