#!/bin/bash
# ═══════════════════════════════════════════════════════════════
# PRISE EN CHARGE EXCLUSIVE - SQL MIGRATION
# ═══════════════════════════════════════════════════════════════

# Exécuter une seule fois pour ajouter la colonne claimed_by

mysql -h $DB_HOST -u $DB_USER -p$DB_PASSWORD $DB_NAME << EOF

-- ✅ Ajouter la colonne claimed_by à la table reports
-- Cette colonne enregistre l'ID de l'admin qui a pris en charge
ALTER TABLE reports ADD COLUMN claimed_by INT NULL DEFAULT NULL;

-- Vérification (optionnel)
-- DESCRIBE reports;
-- SELECT * FROM reports LIMIT 1;

-- ✅ Migration terminée
-- Les signalements existants auront claimed_by = NULL
-- Quand un admin prend en charge, claimed_by sera défini à son user_id

EOF

echo "✅ Migration completed successfully!"
echo "La colonne 'claimed_by' a été ajoutée à la table 'reports'"
