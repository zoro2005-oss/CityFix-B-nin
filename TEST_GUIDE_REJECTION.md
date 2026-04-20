# 🧪 Guide de Test - Système de Rejet et Correction

## 📋 Prérequis

1. **Exécuter la migration SQL** :
   ```bash
   mysql -u root -p cityfix_benin < add_rejection_count_column.sql
   ```

2. **Vérifier que la colonne existe** :
   ```sql
   DESCRIBE reports;
   ```
   Tu dois voir `rejection_count INT`

3. **Redémarrer le serveur** :
   ```bash
   cd server
   npm start
   ```

---

## 🎯 Test 1 : Rejet par SuperAdmin

### Étapes :

1. **Connecte-toi en SuperAdmin**
   - URL : `/superadmin`
   - Email : ton email superadmin
   - Password : ton mot de passe

2. **Va dans "Signalements"**
   - Clique sur un signalement en attente

3. **Clique sur "Rejeter le signalement"**
   - Une modale rouge doit s'ouvrir
   - Champ textarea pour le motif

4. **Test sans motif** (doit échouer) :
   - Clique "Confirmer le rejet" sans rien écrire
   - ✅ Doit afficher : "Vous devez fournir un motif de rejet"

5. **Test avec motif** (doit réussir) :
   - Écris : "Catégorie incorrecte, veuillez choisir 'Routes dégradées'"
   - Clique "Confirmer le rejet"
   - ✅ Doit afficher : "❌ Signalement rejeté"

### Vérification Backend (console) :

```
🔴 REJECT ID: [uuid du signalement]
📝 REASON: Catégorie incorrecte, veuillez choisir 'Routes dégradées'
✅ SQL RESULT: OkPacket { affectedRows: 1, ... }
❌ Signalement rejeté: [uuid] Motif: Catégorie incorrecte...
```

### Vérification Base de données :

```sql
SELECT id, status, rejection_reason, rejection_count 
FROM reports 
WHERE id = '[uuid]';
```

**Résultat attendu** :
```
status = 'rejected'
rejection_reason = 'Catégorie incorrecte, veuillez choisir...'
rejection_count = 1
```

---

## 🎯 Test 2 : Affichage du motif côté Citoyen

### Étapes :

1. **Connecte-toi en Citoyen**
   - URL : `/connexion`
   - Email : ton email citoyen
   - Password : ton mot de passe

2. **Va dans "Mes signalements"**
   - URL : `/mes-signalements`
   - Tu dois voir le signalement rejeté

3. **Clique sur le signalement rejeté**
   - URL : `/mes-signalements/[uuid]`

4. **Vérifie l'affichage** :
   - ✅ Badge "Rejeté" visible
   - ✅ Bloc rouge avec ⚠️ "Motif du rejet"
   - ✅ Texte : "Catégorie incorrecte, veuillez choisir 'Routes dégradées'"

---

## 🎯 Test 3 : Édition du signalement rejeté

### Étapes :

1. **Clique sur "Modifier mon signalement"**
   - Bouton visible sous le motif du rejet
   - URL : `/signaler?edit=[uuid]`

2. **Vérifie le formulaire** :
   - ✅ Message amber : "⚠️ Ce signalement a été rejeté (1 fois)"
   - ✅ Tous les champs pré-remplis
   - ✅ Titre = "ancien titre"
   - ✅ Catégorie = "ancienne catégorie"
   - ✅ Description = "ancienne description"

3. **Modifie des champs** :
   - Change la catégorie (ex: "waste" → "road")
   - Modifie le titre
   - Change la description

4. **Vérifie le bouton** :
   - ✅ Doit afficher : "Mettre à jour et renvoyer" (pas "Envoyer")

5. **Clique sur "Mettre à jour et renvoyer"**
   - ✅ Toast : "✅ Signalement modifié avec succès !"
   - ✅ Redirection vers `/mes-signalements/[uuid]`

### Vérification Backend (console) :

```
🔄 UPDATE SQL: UPDATE reports SET title = ?, description = ?, category = ?, status = ?, rejection_reason = NULL, updated_at = NOW() WHERE id = ?
📝 Values: ['Nouveau titre', 'Nouvelle description', 'road', 'pending', '[uuid]']
✅ Signalement mis à jour: [uuid] Nouveau statut: pending
```

### Vérification Base de données :

```sql
SELECT id, status, rejection_reason, rejection_count, title, category, updated_at 
FROM reports 
WHERE id = '[uuid]';
```

**Résultat attendu** :
```
status = 'pending' (repassé en attente)
rejection_reason = NULL (effacé)
rejection_count = 1 (conservé)
title = 'Nouveau titre' (modifié)
category = 'road' (modifié)
updated_at = [timestamp récent]
```

---

## 🎯 Test 4 : Rejet multiple (compteur)

### Étapes :

1. **Reconnecte-toi en SuperAdmin**

2. **Va dans "Signalements" → Filtre "En attente"**
   - Tu dois revoir le signalement (il est repassé en pending)

3. **Rejette-le une 2ème fois** :
   - Motif : "Image toujours floue, veuillez fournir une photo claire"

4. **Vérification Base de données** :

```sql
SELECT id, status, rejection_reason, rejection_count 
FROM reports 
WHERE id = '[uuid]';
```

**Résultat attendu** :
```
status = 'rejected'
rejection_reason = 'Image toujours floue...'
rejection_count = 2 (incrémenté!)
```

5. **Côté Citoyen** :
   - Va sur `/signaler?edit=[uuid]`
   - ✅ Message : "⚠️ Ce signalement a été rejeté (2 fois)"

---

## 🎯 Test 5 : Cas d'erreur

### Test A : Signalement inexistant

```bash
curl -X PUT http://localhost:3001/reports/fake-id/reject \
  -H "Content-Type: application/json" \
  -d '{"rejection_reason":"test"}'
```

**Résultat attendu** :
```json
{
  "message": "Signalement introuvable ou non modifié"
}
```
Status HTTP : 404

### Test B : Motif vide

Depuis le frontend :
- Clique "Rejeter" sans écrire de motif
- ✅ Doit bloquer avec message d'erreur

---

## ✅ Checklist de validation

- [ ] Colonne `rejection_count` créée dans la DB
- [ ] SuperAdmin peut rejeter avec motif obligatoire
- [ ] `rejection_count` s'incrémente à chaque rejet
- [ ] Citoyen voit le motif du rejet (bloc rouge)
- [ ] Bouton "Modifier" visible sur signalements rejetés
- [ ] Formulaire pré-rempli en mode édition
- [ ] Message "rejeté (X fois)" affiché
- [ ] Bouton "Mettre à jour et renvoyer" fonctionne
- [ ] Statut repasse à `pending` après modification
- [ ] `rejection_reason` mis à NULL après modification
- [ ] `rejection_count` conservé après modification
- [ ] Signalement réapparaît dans "En attente" côté SuperAdmin
- [ ] Logs backend visibles et corrects

---

## 🐛 Debug en cas de problème

### Le rejet ne fonctionne pas ?

1. **Vérifie les logs backend** :
   ```
   🔴 REJECT ERROR: [message d'erreur]
   ```

2. **Vérifie la console navigateur** :
   ```
   ❌ ERROR RESPONSE: { message: "..." }
   ```

3. **Vérifie la base de données** :
   ```sql
   SHOW COLUMNS FROM reports LIKE 'rejection%';
   ```

### Le compteur ne s'incrémente pas ?

```sql
-- Reset manuel
UPDATE reports SET rejection_count = 0 WHERE id = '[uuid]';

-- Test direct
UPDATE reports 
SET rejection_count = IFNULL(rejection_count, 0) + 1 
WHERE id = '[uuid]';
```

### Le motif ne s'affiche pas côté citoyen ?

1. **Vérifie dans la DB** :
   ```sql
   SELECT rejection_reason FROM reports WHERE id = '[uuid]';
   ```

2. **Vérifie le frontend** :
   - F12 → Console
   - Cherche : `rejectionReason`

3. **Vérifie la normalisation** :
   - `rejection_reason` (DB) → `rejectionReason` (frontend)

---

## 📊 Requêtes SQL utiles

### Voir tous les signalements rejetés :
```sql
SELECT id, title, status, rejection_reason, rejection_count, updated_at
FROM reports
WHERE status = 'rejected'
ORDER BY rejection_count DESC;
```

### Statistiques de rejets :
```sql
SELECT 
  COUNT(*) as total_reports,
  SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_reports,
  AVG(rejection_count) as avg_rejections,
  MAX(rejection_count) as max_rejections
FROM reports;
```

### Signalements rejetés plus de 2 fois :
```sql
SELECT id, title, rejection_count, rejection_reason
FROM reports
WHERE rejection_count > 2
ORDER BY rejection_count DESC;
```

---

## 🎉 Test réussi si :

✅ Tous les tests passent
✅ Logs backend propres
✅ Base de données cohérente
✅ UX fluide côté SuperAdmin et Citoyen
