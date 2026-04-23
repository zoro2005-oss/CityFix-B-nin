# ✅ Prise en Charge Exclusive - Configuration

## 🗄️ ÉTAPE 1 : Migrer la base de données

Exécuter **une seule fois** dans votre client MySQL (phpMyAdmin, MySQL Workbench, ou CLI) :

```sql
ALTER TABLE reports ADD COLUMN claimed_by INT NULL DEFAULT NULL;
```

**Vérification :**
```sql
DESCRIBE reports;
-- Vous devez voir la colonne `claimed_by` de type INT, DEFAULT NULL
```

---

## 📋 RÉSUMÉ DES MODIFICATIONS

### Backend (`server/routes/dashboard.js`)

**GET /dashboard/reports :**
- ✅ Ajout de `r.claimed_by as claimedBy` dans le SELECT

**PUT /dashboard/reports/:id/status :**
- ✅ Cas `in_progress` : Vérifie `claimed_by IS NULL`, puis SET `claimed_by = userId`
- ✅ Cas `resolved` : Vérifie que `claimed_by = userId` (seul le claimer peut résoudre)
- ✅ Réponses d'erreur : 409 ALREADY_CLAIMED, 403 NOT_OWNER

### Frontend (`src/pages/dashboard/SignalementsZone.tsx`)

**Interface Report :**
- ✅ Ajout de `claimedBy?: string | null;` dans `src/types/report.ts`

**HandlerClaimReport :**
- ✅ Gestion spécifique de l'erreur 409 ALREADY_CLAIMED
- ✅ Rafraîchissement auto des données après une tentative de claim
- ✅ Message toast dédié

**Section Boutons Action :**
- ✅ Cas 1 : `status === 'confirmed'` → Bouton jaune "Prendre en charge"
- ✅ Cas 2 : `status === 'in_progress' && claimedBy === user.id` → Bouton vert "Marquer résolu"
- ✅ Cas 3 : `status === 'in_progress' && claimedBy !== user.id` → Badge orange "Déjà pris en charge" (lecture seule)
- ✅ Cas 4 : `status === 'resolved'` → Badge vert "Signalement résolu"

---

## 🚀 DÉPLOIEMENT

### 1️⃣ Database
```bash
# SQL uniquement
ALTER TABLE reports ADD COLUMN claimed_by INT NULL DEFAULT NULL;
```

### 2️⃣ Backend
Redémarrer le serveur :
```bash
npm run dev
# ou
node server/server.js
```

### 3️⃣ Frontend
```bash
npm run dev
```

---

## 🧪 TESTS DE VALIDATION

### Test 1 : Prendre en charge
```bash
# Admin 1 prend en charge un signalement "confirmed"
POST /dashboard/reports/{reportId}/status
Body: { "status": "in_progress" }

# Résultat attendu :
{
  "success": true,
  "claimedBy": "admin1_id",
  "status": "in_progress"
}
```

### Test 2 : Erreur ALREADY_CLAIMED
```bash
# Admin 2 tente de prendre le même signalement
POST /dashboard/reports/{reportId}/status
Body: { "status": "in_progress" }

# Résultat attendu (409) :
{
  "error": "Déjà pris en charge par un autre admin",
  "code": "ALREADY_CLAIMED"
}
```

### Test 3 : Résoudre (seul le claimer peut)
```bash
# Admin 1 résout son signalement
PUT /dashboard/reports/{reportId}/status
Body: { "status": "resolved" }

# Résultat : 200 OK ✅

# Admin 2 tente de résoudre le même signalement
# Résultat (403) :
{
  "error": "Seul l'admin qui a pris en charge peut résoudre",
  "code": "NOT_OWNER"
}
```

### Test 4 : Frontend - Voir le badge "Déjà pris en charge"
1. Admin 1 : Voir la carte avec bouton "Prendre en charge"
2. Admin 1 : Cliquer sur le bouton → statut passe à "in_progress"
3. Admin 1 : Voir le bouton "Marquer résolu" (vert)
4. Admin 2 : Voir le badge orange "Déjà pris en charge" (non cliquable)

---

## 📊 FLUX DE DONNÉES

```
Frontend (SignalementsZone.tsx)
  ↓
handleClaimReport(reportId)
  ↓
updateStatus(reportId, 'in_progress')
  ↓
Backend (PUT /dashboard/reports/:id/status)
  ↓
  ├─ Vérifier claimed_by IS NULL
  ├─ Si oui → SET claimed_by = userId ✅
  └─ Si non → Retourner 409 ALREADY_CLAIMED
  ↓
Frontend reçoit réponse
  ├─ Si 409 → toast.error() + refetch()
  └─ Si 200 → toast.success() + refetch()
  ↓
Frontend affiche le bon bouton selon claimedBy
```

---

## 🔒 SÉCURITÉ

✅ **Backend filtering** : Le serveur vérifie que l'admin ne peut agir que sur sa ville/catégorie
✅ **Exclusive claim** : Impossible de claimer deux fois le même signalement
✅ **Ownership check** : Seul le claimer peut résoudre
✅ **Parameterized queries** : Prévention SQL injection
✅ **JWT required** : Tous les endpoints protégés

---

## 📝 NOTES

- `claimed_by` reste `NULL` tant que personne ne prend en charge
- Une fois claimé, `claimed_by` ne change jamais (même après résolution)
- Les autres admins de la même ville/catégorie continuent de voir le signalement, mais lecture seule
- Possible future : Afficher le nom de l'admin qui a pris en charge

---

**Date de déploiement :** 22 avril 2026
**Version :** 1.0 (Prise en charge exclusive)
