## Migration Vote Supabase → API Node.js Local

### 📋 Vue d'ensemble
Remplacement complet du système de vote Supabase (`placeholder.supabase.co`) 
par une API Node.js locale (`http://localhost:3001`).

---

## 🔧 Fichiers Modifiés

### 1️⃣ Frontend - Hook useVote.ts
**Fichier:** `src/hooks/useVote.ts`

**Changements:**
- ❌ Suppression: `@tanstack/react-query` (useMutation, useQuery)
- ❌ Suppression: Supabase client import
- ✅ Ajout: Fetch API vers `GET /reports/:id/vote/check` et `POST /reports/:id/vote`
- ✅ Ajout: Event custom "vote-updated" pour synchronisation en temps réel
- ✅ Récupération du token depuis `useCitizenAuth()`

**Endpoints API utilisés:**
- `GET /reports/:id/vote/check` → Vérifier si utilisateur a voté
- `POST /reports/:id/vote` → Toggle vote (add/remove)

---

### 2️⃣ Frontend - Composant ReportCard.tsx
**Fichier:** `src/components/reports/ReportCard.tsx`

**Changements:**
- ✅ Ajout state: `const [localVotes, setLocalVotes] = useState(report.votes || 0);`
- ✅ Ajout useEffect: Écouter l'événement "vote-updated" pour mise à jour temps réel
- ✅ Remplacement: `{report.votes}` → `{localVotes}` dans le JSX
- ✅ Import ajouté: `useEffect` from "react"

**Résultat:** Le compteur de votes se met à jour en temps réel sans rechargement page.

---

### 3️⃣ Backend - Routes API (server.js)
**Fichier:** `server/server.js`

**Changements:**

#### Route 1 - GET /reports/:id/vote/check
```javascript
// Vérifier si utilisateur a voté
GET /reports/:id/vote/check
Headers: Authorization: Bearer <token>
Response: { hasVoted: boolean }
```

#### Route 2 - POST /reports/:id/vote (Toggle)
```javascript
// Ajouter ou supprimer un vote
POST /reports/:id/vote
Headers: Authorization: Bearer <token>
Response: { 
  hasVoted: boolean,     // État après action
  votes: number         // Total votes pour le signalement
}
```

**Logique du toggle:**
1. Vérifier que le signalement existe
2. Si utilisateur a voté → DELETE (hasVoted = false)
3. Si utilisateur n'a pas voté → INSERT (hasVoted = true)
4. Compter les votes totaux
5. Mettre à jour colonne `reports.votes`

---

## 🗄️ Base de Données

### Table votes
```sql
CREATE TABLE IF NOT EXISTS votes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id VARCHAR(255) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_vote (report_id, user_id),
  KEY idx_report (report_id),
  KEY idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### Colonne votes dans reports
```sql
ALTER TABLE reports 
ADD COLUMN IF NOT EXISTS votes INT DEFAULT 0 AFTER status;
```

---

## 🚀 Instructions de Déploiement

### Étape 1 - Exécuter les migrations SQL
```sql
-- 1. Créer table votes
CREATE TABLE IF NOT EXISTS votes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id VARCHAR(255) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_vote (report_id, user_id),
  KEY idx_report (report_id),
  KEY idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Ajouter colonne votes à reports
ALTER TABLE reports 
ADD COLUMN IF NOT EXISTS votes INT DEFAULT 0 AFTER status;

-- 3. Mettre à jour les votes existants
UPDATE reports 
SET votes = (
  SELECT COUNT(*) FROM votes WHERE votes.report_id = reports.id
) 
WHERE votes IS NULL OR votes = 0;
```

### Étape 2 - Vérifier les fichiers TypeScript
```bash
# Aucune dépendance Supabase ou @tanstack/react-query
grep -r "supabase" src/hooks/useVote.ts        # ✅ Aucun résultat
grep -r "@tanstack/react-query" src/hooks/useVote.ts  # ✅ Aucun résultat
```

### Étape 3 - Tester le flux complet
1. **Frontend:** Ouvrir une carte signalement (ReportCard)
2. **Action:** Cliquer bouton vote (ThumbsUp)
3. **Vérification 1:** Compteur s'incrémente/décrémente localement
4. **Vérification 2:** État de vote persiste au rechargement page
5. **Vérification 3:** Autres utilisateurs voient les votes à jour
6. **Backend logs:** Messages "Vote toggled for report X..."

---

## 🔄 Flux du Vote

### Scénario: Utilisateur clique "J'aime"

```
Frontend (ReportCard)
       ↓
   handleVote()
       ↓
   toggleVote() [Hook useVote]
       ↓
   POST /reports/:id/vote ← Backend API
       ↓
   [Backend - server.js]
   - Vérifier authentification ✓
   - Vérifier signal existe ✓
   - Check vote existe?
     - OUI → DELETE, hasVoted=false
     - NON → INSERT, hasVoted=true
   - Compter votes totaux
   - UPDATE reports.votes
       ↓
   Response { hasVoted, votes }
       ↓
   Frontend - useVote Hook
   - Mettre à jour hasVoted state
   - Dispatch event "vote-updated"
       ↓
   ReportCard useEffect
   - Écouter "vote-updated"
   - setLocalVotes(data.votes)
       ↓
   UI se met à jour en temps réel ✓
```

---

## ✅ Checklist Déploiement

- [ ] Exécuter migrations SQL (table votes + colonne)
- [ ] Arrêter serveur backend
- [ ] Remplacer `server/server.js` (routes updated)
- [ ] Arrêter serveur frontend
- [ ] Remplacer `src/hooks/useVote.ts` (new implementation)
- [ ] Remplacer `src/components/reports/ReportCard.tsx` (event listener)
- [ ] Redémarrer backend: `npm run dev` dans `/server`
- [ ] Redémarrer frontend: `npm run dev` dans `/` (racine)
- [ ] Tester vote functionality dans le navigateur
- [ ] Vérifier console logs backend: "Vote toggled for report..."
- [ ] Vérifier console browser: aucune erreur Supabase

---

## 🐛 Troubleshooting

**Problème:** ERR_NAME_NOT_RESOLVED pour Supabase
✅ **Solution:** Complète - Supabase totalement remplacé. Aucune référence subsiste.

**Problème:** Vote ne persiste pas
✅ **Solution:** Vérifier que:
1. Token JWT valide en Authorization header
2. Table `votes` créée avec PRIMARY KEY `(report_id, user_id)`
3. Colonne `votes` existe dans table `reports`

**Problème:** Compteur ne se met pas à jour
✅ **Solution:** Vérifier que:
1. L'événement "vote-updated" est dispatché (check console)
2. ReportCard écoute l'événement (check useEffect)
3. user.id est un STRING (correspondance avec user_id VARCHAR)

---

## 📊 Performance Notes

- **Direct MySQL query:** ✅ Plus rapide que Supabase REST API
- **UNIQUE constraint:** ✅ Empêche les doublons de votes
- **Indexes:** ✅ Sur report_id et user_id pour requêtes rapides
- **Event dispatch:** ✅ Synchronisation en temps réel sans websockets

---

## 🔐 Sécurité

- ✅ Authentification JWT obligatoire sur POST/GET vote
- ✅ user.id du JWT vérifié contre user_id en DB
- ✅ UNIQUE constraint prévient les multiples votes
- ✅ MySQL injection protection via parameterized queries

