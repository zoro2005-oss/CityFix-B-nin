# 🚀 PRISE EN CHARGE EXCLUSIVE - GUIDE COMPLET DE DÉPLOIEMENT

## 📋 RÉSUMÉ EXÉCUTIF

Implémentation de la logique de **prise en charge exclusive** pour CityFix Bénin :
- Un admin municipal peut prendre en charge un signalement
- Les autres admins de la même zone voient un badge "Déjà pris en charge" (lecture seule)
- Seul le claimer peut marquer le signalement comme résolu

---

## 🔧 MODIFICATIONS RÉALISÉES

### 1️⃣ **Base de Données**

**Nouvelle colonne :**
```sql
ALTER TABLE reports ADD COLUMN claimed_by INT NULL DEFAULT NULL;
```

- **Type:** INT (ID de l'admin)
- **Valeur par défaut:** NULL
- **Signification:** `NULL` = pas encore pris en charge, `{uid}` = pris en charge par cet admin

---

### 2️⃣ **Backend (server/routes/dashboard.js)**

#### GET /dashboard/reports
```javascript
// AJOUT : claimed_by dans le SELECT
r.claimed_by as claimedBy,
```

**Résultat:** Les reports incluent maintenant `claimedBy` (null ou user_id)

#### PUT /dashboard/reports/:id/status

**Nouvelle logique :**

- **Cas `in_progress` (Prendre en charge) :**
  ```
  IF claimed_by IS NULL
    → SET claimed_by = userId ✅
  ELSE
    → Retourner 409 ALREADY_CLAIMED ❌
  ```

- **Cas `resolved` (Marquer résolu) :**
  ```
  IF claimed_by = userId
    → Mettre à jour le statut ✅
  ELSE
    → Retourner 403 NOT_OWNER ❌
  ```

- **Erreurs :**
  - **409 ALREADY_CLAIMED** : Un autre admin l'a déjà pris en charge
  - **403 NOT_OWNER** : Tu n'es pas celui qui l'a pris en charge
  - **400 NOT_CLAIMED** : Personne n'a claimé ce signalement

---

### 3️⃣ **Frontend (src/pages/dashboard/SignalementsZone.tsx)**

#### Type Report (src/types/report.ts)
```typescript
export interface Report {
  // ... autres champs ...
  claimedBy?: string | null; // ✨ NOUVEAU
}
```

#### handleClaimReport — Gestion erreur 409
```typescript
if (error.code === 'ALREADY_CLAIMED' || error.response?.data?.code === 'ALREADY_CLAIMED') {
  toast.error('Ce signalement a déjà été pris en charge par un autre admin');
  await refetch(); // Rafraîchir pour voir le vrai statut
}
```

#### Logique des boutons (4 cas)

```tsx
{/* Cas 1 : Confirmé → Tous les admins voient "Prendre en charge" */}
{report.status === 'confirmed' && (
  <Button onClick={() => handleClaimReport(report.id)}>
    Prendre en charge
  </Button>
)}

{/* Cas 2 : En cours + C'est MOI → Je vois "Marquer résolu" */}
{report.status === 'in_progress' && report.claimedBy === user?.id && (
  <Button onClick={() => handleResolveReport(report.id)}>
    ✅ Marquer résolu
  </Button>
)}

{/* Cas 3 : En cours + Pas MOI → Badge "Déjà pris en charge" */}
{report.status === 'in_progress' && report.claimedBy && report.claimedBy !== user?.id && (
  <div className="bg-orange-50 border border-orange-200">
    <Clock className="h-3.5 w-3.5" />
    Déjà pris en charge
  </div>
)}

{/* Cas 4 : Résolu → Badge vert "Signalement résolu" */}
{report.status === 'resolved' && (
  <div className="text-green-600">
    ✅ Signalement résolu
  </div>
)}
```

---

## 🚀 ÉTAPES DE DÉPLOIEMENT

### Étape 1️⃣ : Migration Base de Données

**Dans phpMyAdmin ou MySQL CLI :**
```sql
ALTER TABLE reports ADD COLUMN claimed_by INT NULL DEFAULT NULL;
```

**Vérification :**
```sql
DESCRIBE reports;
-- Vérifiez que la colonne claimed_by existe, type INT, DEFAULT NULL
```

---

### Étape 2️⃣ : Déployer le Backend

**Remplacer ou COPIER :**
- [FICHIER_COMPLET_dashboard_claimed_by.js](FICHIER_COMPLET_dashboard_claimed_by.js) 
  → `server/routes/dashboard.js`

**Ou modifier manuellement :**
1. Dans `GET /dashboard/reports`, ajouter `r.claimed_by as claimedBy,` au SELECT
2. Remplacer complètement le `PUT /dashboard/reports/:id/status` par la nouvelle logique

**Redémarrer :**
```bash
npm run dev
# ou
node server/server.js
```

---

### Étape 3️⃣ : Ajuster les Types TypeScript

**Fichier à modifier :** `src/types/report.ts`

Ajouter à l'interface `Report` :
```typescript
claimedBy?: string | null; // ID de l'admin qui a pris en charge
```

Ou copier entièrement depuis [FICHIER_COMPLET_report_types_claimed_by.ts](FICHIER_COMPLET_report_types_claimed_by.ts)

---

### Étape 4️⃣ : Déployer le Frontend

**Remplacer ou COPIER :**
- [FICHIER_COMPLET_SignalementsZone_claimed_by.tsx](FICHIER_COMPLET_SignalementsZone_claimed_by.tsx)
  → `src/pages/dashboard/SignalementsZone.tsx`

**Ou modifier manuellement :**

1. **handleClaimReport** : Ajouter gestion 409 ALREADY_CLAIMED
2. **Section boutons** : Remplacer par les 4 cas (voir ci-dessus)

**Redémarrer :**
```bash
npm run dev
```

---

## ✅ CHECKLIST DE VALIDATION

```
□ SQL ALTER TABLE exécutée
  → Vérifier colonne dans phpMyAdmin

□ Backend redémarré
  → Vérifier logs : "✅ Signalement {id} pris en charge par {userId}"

□ Frontend redéployé
  → npm run dev sans erreurs TS

□ Test 1 : Prendre en charge
  → Cliquer sur "Prendre en charge"
  → Toast success : "Signalement pris en charge"
  → Bouton change en "Marquer résolu"

□ Test 2 : Multiple admins
  → Admin 1 : Prend en charge report A
  → Admin 2 : Voit badge "Déjà pris en charge" sur report A
  → Admin 2 : Clique "Prendre en charge" → Toast error

□ Test 3 : Résoudre
  → Admin 1 : Clique "Marquer résolu"
  → Report A : Passe en "Résolu" (badge vert)

□ Test 4 : Non-claimer ne peut pas résoudre
  → Admin 2 : Refresh la page
  → Admin 2 : Voit "Déjà pris en charge" (pas de bouton "Résoudre")

□ Test 5 : localStorage
  → DevTools → Application → localStorage
  → Vérifier "citizen_user" contient user.id
```

---

## 📊 FLUX DE DONNÉES

```
┌─────────────────────────────────────────────────────────┐
│ Frontend (SignalementsZone.tsx)                         │
│  - Affiche 4 états des boutons par report               │
│  - report.status + report.claimedBy                     │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────┐
│ handleClaimReport / handleResolveReport                 │
│  - updateStatus(reportId, 'in_progress' | 'resolved')  │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────┐
│ Backend (PUT /dashboard/reports/:id/status)            │
│                                                         │
│ in_progress:                                            │
│  ✓ claimed_by IS NULL → SET claimed_by = userId        │
│  ✗ claimed_by IS NOT NULL → 409 ALREADY_CLAIMED        │
│                                                         │
│ resolved:                                               │
│  ✓ claimed_by = userId → UPDATE status                 │
│  ✗ claimed_by ≠ userId → 403 NOT_OWNER                 │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────┐
│ Database (reports table)                                │
│  - UPDATE reports SET claimed_by = ?, status = ? ...    │
└─────────────────────────────────────────────────────────┘
```

---

## 🔒 SÉCURITÉ

✅ **Exclusive claim** : Impossible de claimer deux fois
✅ **Ownership verification** : Seul le claimer peut résoudre  
✅ **Backend filtering** : Toutes les checks côté serveur
✅ **Parameterized queries** : Protection SQL injection
✅ **JWT required** : Authentification obligatoire
✅ **Role-based** : Seulement municipal_admin

---

## 🐛 DEBUGGING

### Le badge "Déjà pris en charge" n'apparaît pas
```
→ Vérifier que report.claimedBy existe dans la réponse
→ DevTools → Network → GET /dashboard/reports → Preview
→ Chercher "claimedBy" dans la réponse

Cause probable : backend pas redéployé
```

### Erreur "ALREADY_CLAIMED" ne s'affiche pas
```
→ Vérifier que handleClaimReport capture error.code
→ Vérifier que le backend retourne code: 'ALREADY_CLAIMED'

Cause probable : réponse backend non traitée correctement
```

### claimed_by reste null même après claim
```
→ Vérifier colonneexiste en DB : DESCRIBE reports
→ Vérifier backend SET claimed_by = userId

Cause probable : SQL ALTER TABLE oubliée
```

---

## 📁 FICHIERS DE RÉFÉRENCE

| Fichier | Description |
|---------|-------------|
| [PRISE_EN_CHARGE_EXCLUSIVE_SETUP.md](PRISE_EN_CHARGE_EXCLUSIVE_SETUP.md) | Guide rapide + tests |
| [FICHIER_COMPLET_dashboard_claimed_by.js](FICHIER_COMPLET_dashboard_claimed_by.js) | Backend complet |
| [FICHIER_COMPLET_SignalementsZone_claimed_by.tsx](FICHIER_COMPLET_SignalementsZone_claimed_by.tsx) | Frontend complet |
| [FICHIER_COMPLET_report_types_claimed_by.ts](FICHIER_COMPLET_report_types_claimed_by.ts) | Types TypeScript |
| [migration_add_claimed_by.sh](migration_add_claimed_by.sh) | Script SQL migration |

---

## 🎯 RÉSULTAT FINAL

**Admin 1 (Prend en charge) :**
```
Statut badge : "En cours" (bleu)
Bouton affichés : "✅ Marquer résolu" (vert)
Peut marquer comme résolu : ✅
```

**Admin 2 (Même zone) :**
```
Statut badge : "En cours" (bleu)
Badge affiche : "Déjà pris en charge" (orange)
Bouton affichés : Aucun (lecture seule)
Peut intervenir : ❌
```

**Après résolution :**
```
Statut badge : "Résolu" (vert)
Pour tous les admins : "✅ Signalement résolu"
```

---

**Date de déploiement :** 22 avril 2026  
**Version :** 1.0 (Prise en charge exclusive)  
**Environnement :** urbancityfix-benin.app
