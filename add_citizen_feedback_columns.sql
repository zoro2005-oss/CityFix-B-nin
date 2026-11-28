-- Migration : ajout des colonnes pour le feedback citoyen
-- À exécuter dans votre base de données MySQL

ALTER TABLE reports 
  ADD COLUMN IF NOT EXISTS feedback_token VARCHAR(36) NULL DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS citizen_confirmed BOOLEAN NULL DEFAULT NULL;

-- Index pour accélérer la recherche par token
CREATE INDEX IF NOT EXISTS idx_reports_feedback_token ON reports(feedback_token);
