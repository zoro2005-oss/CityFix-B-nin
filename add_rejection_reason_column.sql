-- Add rejection_reason column to reports table
-- This stores the reason why a report was rejected by SuperAdmin

ALTER TABLE `reports` 
ADD COLUMN `rejection_reason` TEXT NULL COMMENT 'Motif du rejet par le SuperAdmin' 
AFTER `status`;

-- Update existing rejected reports to have null rejection_reason
UPDATE `reports` 
SET `rejection_reason` = NULL 
WHERE `status` = 'rejected' AND `rejection_reason` IS NULL;
