-- Ajouter la colonne audio_url à la table reports
-- Utilisation de LONGTEXT pour supporter les fichiers audio en Base64
ALTER TABLE `reports` 
ADD COLUMN `audio_url` LONGTEXT DEFAULT NULL COMMENT 'Fichier audio en Base64 (note vocale)' AFTER `image_url`;

-- Optionnel : Si tu veux aussi augmenter la taille de image_url pour supporter les images lourdes
-- Décommente la ligne suivante si nécessaire
-- ALTER TABLE `reports` MODIFY `image_url` LONGTEXT DEFAULT NULL COMMENT 'Image en Base64';
