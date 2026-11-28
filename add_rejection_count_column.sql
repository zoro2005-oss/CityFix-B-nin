-- Add rejection_count column to reports table
-- This tracks how many times a report has been rejected

ALTER TABLE `reports` 
ADD COLUMN `rejection_count` INT DEFAULT 0 COMMENT 'Nombre de fois que le signalement a été rejeté' 
AFTER `rejection_reason`;

-- Update existing rejected reports to have rejection_count = 1
UPDATE `reports` 
SET `rejection_count` = 1 
WHERE `status` = 'rejected' AND `rejection_count` = 0;
