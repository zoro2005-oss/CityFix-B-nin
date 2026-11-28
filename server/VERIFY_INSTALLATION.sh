#!/bin/bash

# 🔍 SCRIPT DE VÉRIFICATION - Endpoint Dashboard Municipal
# 
# Ce script vérifie que tous les fichiers sont en place
# et que l'intégration s'est bien déroulée
#
# Usage: bash server/VERIFY_INSTALLATION.sh

echo "🔍 Vérification de l'installation du Dashboard Municipal..."
echo ""

ERRORS=0
WARNINGS=0

# ============================================================
# VÉRIFIER LES FICHIERS CRÉÉS
# ============================================================
echo "📁 Vérification des fichiers..."

if [ -f "server/middleware/auth.js" ]; then
  echo "  ✅ server/middleware/auth.js"
else
  echo "  ❌ server/middleware/auth.js - MANQUANT"
  ((ERRORS++))
fi

if [ -f "server/routes/dashboard.js" ]; then
  echo "  ✅ server/routes/dashboard.js"
else
  echo "  ❌ server/routes/dashboard.js - MANQUANT"
  ((ERRORS++))
fi

if [ -f "server/INTEGRATION_GUIDE.md" ]; then
  echo "  ✅ server/INTEGRATION_GUIDE.md"
else
  echo "  ⚠️  server/INTEGRATION_GUIDE.md - Fichier de documentation"
  ((WARNINGS++))
fi

echo ""

# ============================================================
# VÉRIFIER L'INTÉGRATION DANS SERVER.JS
# ============================================================
echo "🔗 Vérification de l'intégration..."

if grep -q "import dashboardRouter from './routes/dashboard.js'" server/server.js; then
  echo "  ✅ Import dashboardRouter trouvé"
else
  echo "  ❌ Import dashboardRouter MANQUANT"
  ((ERRORS++))
fi

if grep -q "app.use('/dashboard', dashboardRouter)" server/server.js; then
  echo "  ✅ Route '/dashboard' enregistrée"
else
  echo "  ❌ Route '/dashboard' MANQUANTE"
  ((ERRORS++))
fi

echo ""

# ============================================================
# VÉRIFIER LA STRUCTURE DU AUTH.JS
# ============================================================
echo "🔐 Vérification du middleware..."

if grep -q "export const authenticateToken" server/middleware/auth.js; then
  echo "  ✅ authenticateToken exporté"
else
  echo "  ❌ authenticateToken MANQUANT"
  ((ERRORS++))
fi

if grep -q "export const authorize" server/middleware/auth.js; then
  echo "  ✅ authorize exporté"
else
  echo "  ❌ authorize MANQUANT"
  ((ERRORS++))
fi

if grep -q "export const requireMunicipalAdmin" server/middleware/auth.js; then
  echo "  ✅ requireMunicipalAdmin exporté"
else
  echo "  ❌ requireMunicipalAdmin MANQUANT"
  ((ERRORS++))
fi

echo ""

# ============================================================
# VÉRIFIER LES ROUTES
# ============================================================
echo "🛣️  Vérification des routes..."

if grep -q "router.get('/reports'" server/routes/dashboard.js; then
  echo "  ✅ GET /dashboard/reports"
else
  echo "  ❌ GET /dashboard/reports MANQUANT"
  ((ERRORS++))
fi

if grep -q "router.get('/reports/stats'" server/routes/dashboard.js; then
  echo "  ✅ GET /dashboard/reports/stats"
else
  echo "  ❌ GET /dashboard/reports/stats MANQUANT"
  ((ERRORS++))
fi

if grep -q "router.put('/reports/:id/status'" server/routes/dashboard.js; then
  echo "  ✅ PUT /dashboard/reports/:id/status"
else
  echo "  ❌ PUT /dashboard/reports/:id/status MANQUANT"
  ((ERRORS++))
fi

echo ""

# ============================================================
# RÉSUMÉ
# ============================================================
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
  echo "✅ INSTALLATION RÉUSSIE!"
  echo ""
  echo "Prochaines étapes:"
  echo "  1. Redémarrer le serveur Node.js"
  echo "  2. Tester les endpoints avec curl"
  echo "  3. Vérifier les logs serveur"
  echo ""
  exit 0
elif [ $ERRORS -gt 0 ]; then
  echo "❌ ERREURS DÉTECTÉES: $ERRORS"
  echo ""
  echo "⚠️  AVERTISSEMENTS: $WARNINGS"
  echo ""
  echo "Veuillez corriger les erreurs avant de continuer."
  exit 1
else
  echo "⚠️  AVERTISSEMENTS: $WARNINGS (non-bloquants)"
  echo ""
  echo "L'installation semble OK, mais certains fichiers de documentation sont manquants."
  exit 0
fi
