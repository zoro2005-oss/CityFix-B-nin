-- Ajouter colonne rejection_reason à la table director_requests
ALTER TABLE `director_requests`
ADD COLUMN `rejection_reason` TEXT NULL COMMENT 'Motif du rejet par le SuperAdmin'
AFTER `reviewed_by`;

-- Mettre à jour les lignes existantes rejetées avec NULL
UPDATE `director_requests`
SET `rejection_reason` = NULL 
WHERE `status` = 'rejected' AND `rejection_reason` IS NULL;

-- Afficher la structure mise à jour
DESCRIBE `director_requests`;
