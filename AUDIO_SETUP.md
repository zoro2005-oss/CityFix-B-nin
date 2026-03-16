# Configuration de l'Audio dans les Signalements

## 🎤 Fonctionnalité Audio Ajoutée

Les utilisateurs peuvent maintenant enregistrer des notes audio lors de la création d'un signalement.

---

## 📋 Configuration Requise

### 1. Base de données SQL ✅

Exécutez cette requête dans phpMyAdmin ou votre outil SQL :

```sql
ALTER TABLE `reports` 
ADD COLUMN `audio_url` varchar(500) DEFAULT NULL COMMENT 'URL du fichier audio du signalement' 
AFTER `image_url`;
```

### 2. Bucket Supabase Storage ⚠️

**Important :** Vous devez créer un bucket dans votre projet Supabase pour stocker les fichiers audio.

#### Étapes à suivre :

1. **Connectez-vous à votre dashboard Supabase**
   - Allez sur : https://supabase.com/dashboard

2. **Accédez au Storage**
   - Dans le menu de gauche, cliquez sur **"Storage"**

3. **Créez un nouveau bucket**
   - Cliquez sur **"New bucket"**
   - Nom du bucket : `report-audio`
   - Laissez les options par défaut (public)
   - Cliquez sur **"Create bucket"**

4. **Configurez les policies de sécurité** (RLS)
   
   Dans la section "Policies" du bucket `report-audio`, ajoutez ces policies :

   **Policy 1 : Upload autorisé pour les utilisateurs connectés**
   ```sql
   CREATE POLICY "Users can upload audio"
   ON storage.objects FOR INSERT
   TO authenticated
   WITH CHECK (bucket_id = 'report-audio');
   ```

   **Policy 2 : Lecture publique**
   ```sql
   CREATE POLICY "Anyone can view audio"
   ON storage.objects FOR SELECT
   TO public
   USING (bucket_id = 'report-audio');
   ```

   **Policy 3 : Suppression par le propriétaire**
   ```sql
   CREATE POLICY "Users can delete their own audio"
   ON storage.objects FOR DELETE
   TO authenticated
   USING (
     bucket_id = 'report-audio' 
     AND auth.uid()::text = (storage.foldername(name))[1]
   );
   ```

---

## 🎯 Comment ça marche ?

### Côté Utilisateur :

1. **Sur la page "Signaler"** (`/signaler`)
2. Remplissez le formulaire comme d'habitude
3. Nouveau bouton **"🎤 Enregistrer une note audio"**
4. Cliquez pour démarrer l'enregistrement
5. Parlez dans votre microphone
6. Cliquez sur **"Arrêter l'enregistrement"**
7. L'audio est enregistré et peut être réécouté avant envoi
8. Soumettez le signalement

### Côté Affichage :

- **Liste des signalements** : Une icône 🎤 apparaît si le signalement contient un audio
- **Dashboard Municipal Admin** : Les signalements avec audio montrent aussi l'icône
- **Page de détail** : Lecteur audio complet pour écouter le message

---

## 📁 Structure des Fichiers Audio

- **Format** : WebM (format audio moderne et compressé)
- **Nomming** : `{user_id}/audio_{timestamp}.webm`
- **Stockage** : Bucket Supabase `report-audio`
- **URL publique** : Générée automatiquement après upload

---

## 🔧 Dépannage

### L'enregistrement ne fonctionne pas ?

1. Vérifiez que votre navigateur supporte l'API MediaRecorder
2. Autorisez l'accès au microphone quand demandé
3. Testez dans Chrome/Firefox (meilleur support)

### L'upload échoue ?

1. Vérifiez que le bucket `report-audio` existe dans Supabase
2. Vérifiez les policies RLS (voir ci-dessus)
3. Consultez la console du navigateur (F12) pour les erreurs

### L'audio ne s'affiche pas ?

1. Vérifiez que la colonne `audio_url` existe dans la table `reports`
2. Vérifiez que l'URL est correcte dans la base de données
3. Testez l'URL directement dans un navigateur

---

## 📊 Modifications Apportées

### Fichiers modifiés :

1. ✅ `cityfix_benin.sql` - Ajout colonne `audio_url`
2. ✅ `src/types/report.ts` - Interface Report mise à jour
3. ✅ `src/components/reports/ReportForm.tsx` - Formulaire avec enregistrement audio
4. ✅ `src/hooks/useReports.ts` - Mapping de la nouvelle colonne
5. ✅ `src/components/reports/ReportCard.tsx` - Affichage icône audio

### Nouvelles dépendances :

Aucune ! Utilisation des APIs natives du navigateur et de Supabase Storage.

---

## 🎉 Prêt !

Une fois le bucket créé et les policies configurées, la fonctionnalité audio sera entièrement opérationnelle !
