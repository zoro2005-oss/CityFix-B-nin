# 🎯 Système Complet de Rejet et Correction des Signalements

## ✅ Fonctionnalités implémentées

### 1. **Rejet par le SuperAdmin**
- Le SuperAdmin peut rejeter un signalement avec un motif obligatoire
- Le motif est sauvegardé dans `rejection_reason`
- Le compteur `rejection_count` est incrémenté automatiquement
- Statut passe à `rejected`

### 2. **Affichage du motif côté Citoyen**
- Le citoyen voit le motif du rejet dans `MonSignalementDetail.tsx`
- Bloc rouge élégant avec icône ⚠️
- Affiche : "Motif du rejet" + le message du SuperAdmin

### 3. **Édition complète du signalement rejeté**
- Bouton "Modifier mon signalement" visible si statut = rejected
- Redirection vers `/signaler?edit=id`
- Formulaire pré-rempli avec toutes les données existantes
- Message d'information : "⚠️ Ce signalement a été rejeté (X fois)"

### 4. **Champs modifiables**
- ✅ Image (nouvelle ou garder l'existante)
- ✅ Catégorie
- ✅ Titre
- ✅ Description texte
- ✅ Audio (nouveau ou garder l'existant)
- ✅ Adresse / Ville
- ✅ Position GPS (latitude/longitude)

### 5. **Renvoi après correction**
- Bouton : "Mettre à jour et renvoyer"
- Backend met à jour tous les champs modifiés
- Statut repasse automatiquement à `pending`
- `rejection_reason` est mis à NULL
- `rejection_count` est conservé (historique)
- `updated_at` mis à jour

## 🔄 Workflow complet

```
1. Citoyen envoie signalement
   → status = pending

2. SuperAdmin vérifie
   → Si bon : status = confirmed ✅
   → Si problème : status = rejected + motif ❌

3. Citoyen voit le motif du rejet
   → Clique sur "Modifier mon signalement"

4. Citoyen corrige les champs nécessaires
   → Modifie image/catégorie/titre/description/audio/adresse

5. Citoyen clique sur "Mettre à jour et renvoyer"
   → status = pending (de nouveau)
   → rejection_reason = NULL
   → rejection_count conservé

6. SuperAdmin revérifie
   → Si bon : confirmed ✅
   → Si problème : rejected + nouveau motif ❌
```

## 📊 Base de données

### Nouvelle colonne ajoutée
```sql
rejection_count INT DEFAULT 0
```

### Migration
Exécuter : `add_rejection_count_column.sql`

### Champs mis à jour lors de l'édition
```sql
UPDATE reports SET
  title = ?,
  description = ?,
  category = ?,
  city = ?,
  address = ?,
  latitude = ?,
  longitude = ?,
  status = 'pending',
  rejection_reason = NULL,
  updated_at = NOW()
WHERE id = ?
```

## 🎨 UX/UI

### Côté Citoyen
- **Message d'information** : Encadré amber en haut du formulaire
- **Compteur de rejets** : Affiché si > 0 (ex: "rejeté (2 fois)")
- **Bouton dynamique** : "Mettre à jour et renvoyer" au lieu de "Envoyer"
- **Motif du rejet** : Bloc rouge dans le détail du signalement

### Côté SuperAdmin
- **Modale de rejet** : Champ textarea obligatoire pour le motif
- **Validation** : Impossible de rejeter sans motif
- **Statistiques** : `rejection_count` disponible pour les stats

## 🔒 Sécurité

- ✅ Vérification que l'utilisateur est l'auteur du signalement
- ✅ Token d'authentification requis
- ✅ SuperAdmin peut modifier tous les signalements
- ✅ Motif de rejet obligatoire côté SuperAdmin

## 📁 Fichiers modifiés

### Backend
- `server/server.js` - Endpoint PUT /reports/:id amélioré
- `server/server.js` - Endpoint PUT /reports/:id/reject avec compteur

### Frontend
- `src/pages/dashboard/MonSignalementDetail.tsx` - Affichage du motif
- `src/components/reports/ReportForm.tsx` - Mode édition complet
- `src/pages/superadmin/SignalementDetail.tsx` - Modale de rejet
- `src/types/report.ts` - Interface Report mise à jour

### SQL
- `add_rejection_reason_column.sql` - Colonne rejection_reason
- `add_rejection_count_column.sql` - Colonne rejection_count

## 🚀 Prochaines améliorations possibles

1. **Historique des rejets** : Table séparée pour tracker tous les rejets
2. **Notifications email** : Avertir le citoyen quand son signalement est rejeté
3. **Limite de rejets** : Maximum 3 rejets avant archivage automatique
4. **Statistiques avancées** : Taux de rejet par catégorie, par ville, etc.
5. **Templates de motifs** : Suggestions de motifs courants pour le SuperAdmin

## 💡 Conseils d'utilisation

### Pour le SuperAdmin
- Soyez précis dans les motifs de rejet
- Indiquez clairement ce que le citoyen doit corriger
- Exemples de bons motifs :
  - "La catégorie sélectionnée ne correspond pas au problème signalé. Veuillez choisir 'Routes dégradées'."
  - "Image floue ou trop sombre. Veuillez fournir une photo plus claire du problème."
  - "Description insuffisante. Précisez la nature exacte du problème et son impact."

### Pour le Citoyen
- Lisez attentivement le motif du rejet
- Corrigez uniquement les champs mentionnés
- Vérifiez vos informations avant de renvoyer
- Vous pouvez renvoyer autant de fois que nécessaire
