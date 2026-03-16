-- Modification de la table reports pour ajouter l'audio
-- Exécutez cette requête dans phpMyAdmin

ALTER TABLE `reports` 
ADD COLUMN `audio_url` LONGTEXT DEFAULT NULL COMMENT 'Données audio en Base64 (data:audio/webm;base64,...)' 
AFTER `image_url`;
