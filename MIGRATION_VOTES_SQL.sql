-- ============================================================
-- MIGRATION VOTES - Créer table et colonne
-- ============================================================

-- Étape 1: Créer la table votes
CREATE TABLE IF NOT EXISTS `votes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID unique du vote',
  `report_id` VARCHAR(255) NOT NULL COMMENT 'ID du signalement',
  `user_id` VARCHAR(36) NOT NULL COMMENT 'ID de l''utilisateur qui vote',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Date du vote',
  UNIQUE KEY `unique_vote` (`report_id`, `user_id`) COMMENT 'Un seul vote par utilisateur par signalement',
  KEY `idx_report` (`report_id`) COMMENT 'Index pour les requêtes par signalement',
  KEY `idx_user` (`user_id`) COMMENT 'Index pour les requêtes par utilisateur'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tableau de vote pour les signalements';

-- Étape 2: Ajouter colonne votes à la table reports si elle n'existe pas
ALTER TABLE `reports` 
ADD COLUMN IF NOT EXISTS `votes` INT DEFAULT 0 COMMENT 'Nombre total de votes' AFTER `status`;

-- Étape 3: Initialiser les votes existants depuis la table votes
UPDATE `reports` 
SET `votes` = (
  SELECT COUNT(*) 
  FROM `votes` v 
  WHERE v.`report_id` = `reports`.`id`
);

-- Affichage des structures pour vérification
SHOW TABLES LIKE 'votes';
DESCRIBE `votes`;
DESCRIBE `reports`;

-- Vérifier les votes totaux
SELECT COUNT(*) as total_votes FROM `votes`;
SELECT COUNT(*) as reports_with_votes FROM `reports` WHERE `votes` > 0;
