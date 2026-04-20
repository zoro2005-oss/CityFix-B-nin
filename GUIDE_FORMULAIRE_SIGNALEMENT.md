# 📝 Guide Complet du Formulaire de Signalement

## 📋 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture du formulaire](#architecture-du-formulaire)
3. [Flux de soumission étape par étape](#flux-de-soumission-étape-par-étape)
4. [Fonctionnalités détaillées](#fonctionnalités-détaillées)
5. [Validation des données](#validation-des-données)
6. [Envoi au backend](#envoi-au-backend)
7. [Workflow après soumission](#workflow-après-soumission)
8. [Cas d'erreur](#cas-derreur)

---

## 🎯 Vue d'ensemble

Le formulaire de signalement permet aux citoyens de rapporter des problèmes urbains via une interface intuitive avec plusieurs modes de saisie.

### Fichiers principaux

| Fichier | Rôle |
|---------|------|
| `src/pages/Signaler.tsx` | Page wrapper avec protection de route |
| `src/components/reports/ReportForm.tsx` | Composant principal du formulaire |
| `src/components/map/LocationPickerMap.tsx` | Carte interactive pour la localisation |
| `server/server.js` (route POST /reports) | Backend qui traite et stocke le signalement |

### Technologies utilisées

- **React** + TypeScript pour l'interface
- **shadcn/ui** pour les composants UI
- **Leaflet** pour la carte interactive
- **MediaRecorder API** pour l'enregistrement audio
- **Geolocation API** pour la localisation GPS
- **Multer** (backend) pour l'upload de fichiers
- **MySQL** pour le stockage

---

## 🏗️ Architecture du formulaire

### Structure des composants

```
Signaler.tsx (Page)
  └─ Layout.tsx (Header + Footer)
      └─ ScrollReveal (Animation)
          └─ ReportForm.tsx (Formulaire)
              ├─ Card (Container)
              ├─ Select (Catégorie)
              ├─ Select (Ville)
              ├─ Select (Quartier - optionnel)
              ├─ Textarea OU Audio (Description)
              ├─ LocationPickerMap (Carte)
              ├─ Input File (Photo)
              └─ Button (Soumettre)
```

---

## 🔄 Flux de soumission étape par étape

### ÉTAPE 1 : Accès à la page `/signaler`

```typescript
// Signaler.tsx - Protection de route
export default function Signaler() {
  const { user } = useCitizenAuth();
  const navigate = useNavigate();

  // Si municipal_admin → redirection vers dashboard
  useEffect(() => {
    if (user?.role === "municipal_admin") {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  // Si citizen → affichage du formulaire
  return (
    <Layout>
      <ReportForm />
    </Layout>
  );
}
```

**Résultat** :
- ✅ Citoyen → Voit le formulaire
- ❌ Municipal Admin → Redirigé vers `/dashboard`
- ❌ Non connecté → Voit un message "Vous devez être connecté"

---

### ÉTAPE 2 : Initialisation du formulaire

```typescript
// ReportForm.tsx - États initiaux
const { user, token } = useCitizenAuth(); // Authentification
const [loading, setLoading] = useState(false); // État de chargement
const [imageFile, setImageFile] = useState<File | null>(null); // Photo
const [title, setTitle] = useState(""); // Titre
const [category, setCategory] = useState<ReportCategory | "">(""); // Catégorie
const [city, setCity] = useState(""); // Ville
const [neighborhood, setNeighborhood] = useState(""); // Quartier
const [latitude, setLatitude] = useState<number | null>(null); // GPS
const [longitude, setLongitude] = useState<number | null>(null); // GPS
const [description, setDescription] = useState(""); // Description texte
const [audioBlob, setAudioBlob] = useState<Blob | null>(null); // Audio
const [descriptionMode, setDescriptionMode] = useState<"text" | "audio">("text"); // Mode
```

---

### ÉTAPE 3 : Remplissage du formulaire

#### 3.1 Champs obligatoires

| Champ | Type | Validation | Exemple |
|-------|------|------------|---------|
| **Titre** | Texte | Requis, min 1 caractère | "Nid-de-poule route principale" |
| **Catégorie** | Select | Requis | "Routes dégradées" |
| **Ville** | Select | Requis | "Cotonou" |
| **Description** | Texte OU Audio | Requis (l'un des deux) | "Grand trou sur la chaussée..." |
| **Localisation** | GPS | Optionnel (défaut: Cotonou) | Lat: 6.3703, Lng: 2.3912 |

#### 3.2 Champs optionnels

| Champ | Type | Description |
|-------|------|-------------|
| **Quartier** | Select | Apparaît après sélection de la ville |
| **Photo** | File (max 5MB) | Preuve visuelle du problème |
| **Audio** | Recording (max 5MB) | Description vocale alternative au texte |

---

### ÉTAPE 4 : Fonctionnalités interactives

#### 4.1 Sélection de la localisation (3 méthodes)

**Méthode 1 : Géolocalisation automatique**
```typescript
const handleGetLocation = () => {
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      setLatitude(pos.coords.latitude);
      setLongitude(pos.coords.longitude);
      toast.success("Position GPS obtenue ! 📍");
    },
    () => toast.error("Impossible d'obtenir votre position")
  );
};
```

**Méthode 2 : Sélection via la ville**
```typescript
const handleCityChange = (selectedCity: string) => {
  setCity(selectedCity);
  const cityData = BENIN_CITIES[selectedCity];
  if (cityData) {
    setLatitude(cityData.lat);  // Coordonnées prédéfinies
    setLongitude(cityData.lng);
    toast.info(`📍 ${selectedCity} sélectionné`);
  }
};
```

**Méthode 3 : Clic sur la carte**
```typescript
const handleMapLocationSelect = (lat: number, lng: number) => {
  setLatitude(lat);
  setLongitude(lng);
  toast.success("📍 Position mise à jour sur la carte");
};
```

---

#### 4.2 Enregistrement audio

**Démarrer l'enregistrement** :
```typescript
const startRecording = async () => {
  // 1. Demander l'accès au microphone
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  
  // 2. Créer un MediaRecorder
  const recorder = new MediaRecorder(stream);
  const chunks: BlobPart[] = [];

  // 3. Collecter les données audio
  recorder.ondataavailable = (e) => chunks.push(e.data);
  
  // 4. À l'arrêt, créer le Blob
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'audio/webm' });
    setAudioBlob(blob);
    setAudioUrl(URL.createObjectURL(blob));
    stream.getTracks().forEach(track => track.stop()); // Fermer le micro
  };

  // 5. Démarrer
  recorder.start();
  setMediaRecorder(recorder);
  setIsRecording(true);
  toast.info("Enregistrement en cours...");
};
```

**Arrêter l'enregistrement** :
```typescript
const stopRecording = () => {
  if (mediaRecorder && isRecording) {
    mediaRecorder.stop();
    setIsRecording(false);
    
    // Vérifier la taille (max 5MB)
    setTimeout(() => {
      if (audioBlob && audioBlob.size > 5 * 1024 * 1024) {
        toast.error("Audio trop lourd ! Max 5MB");
        setAudioBlob(null);
        setAudioUrl(null);
      }
    }, 100);
    
    toast.success("Enregistrement terminé");
  }
};
```

---

#### 4.3 Upload de photo

```typescript
const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (file) {
    // Vérifier la taille (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Fichier trop lourd ! Max 5MB");
      return;
    }
    
    setImageFile(file);
    
    // Créer un aperçu
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  }
};
```

---

### ÉTAPE 5 : Validation avant soumission

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // 1. Vérifier les champs obligatoires
  if (!category || !city) {
    toast.error("Veuillez remplir tous les champs obligatoires");
    return;
  }

  // 2. Vérifier la description (texte OU audio)
  if (descriptionMode === "text" && !description.trim()) {
    toast.error("Veuillez entrer une description textuelle");
    return;
  }
  
  if (descriptionMode === "audio" && !audioBlob) {
    toast.error("Veuillez enregistrer une description audio");
    return;
  }

  // 3. Vérifier le token d'authentification
  const authToken = token;
  if (!authToken) {
    toast.error("Vous devez être connecté pour signaler");
    navigate("/connexion");
    return;
  }

  // ✅ Toutes les validations passent → Soumission
  // ...
};
```

---

### ÉTAPE 6 : Construction du FormData

```typescript
// Création du FormData pour envoi multipart/form-data
const formData = new FormData();

// Champs texte
formData.append('title', title);
formData.append('description', description);
formData.append('category', category);
formData.append('city', city);
formData.append('address', neighborhood || "Non spécifié");
formData.append('latitude', (latitude ?? 6.3703).toString()); // Défaut: Cotonou
formData.append('longitude', (longitude ?? 2.3912).toString());

// Fichier image (si présent)
if (imageFile) {
  formData.append('image_url', imageFile);
}

// Fichier audio (si présent)
if (audioBlob) {
  formData.append('audio_url', audioBlob, 'recording.webm');
}
```

---

### ÉTAPE 7 : Envoi au backend

```typescript
const response = await fetch('http://localhost:3001/reports', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${authToken}`, // Token JWT
  },
  body: formData, // Multipart/form-data
});

// Lire la réponse
const responseText = await response.text();

if (!response.ok) {
  throw new Error(responseText.substring(0, 300));
}

const data = JSON.parse(responseText);

// ✅ Succès
toast.success("Signalement envoyé avec succès !", {
  description: "Les autorités seront notifiées.",
});

// Redirection vers "Mes Signalements"
navigate("/mes-signalements");
```

---

## 🔧 Traitement backend (server.js)

### Route POST /reports

```javascript
app.post('/reports', authenticateToken, upload.fields([
  { name: 'image_url' }, 
  { name: 'audio_url' }
]), async (req, res) => {
  
  // 1. Extraire les données du body
  const { title, description, category, address, city, latitude, longitude } = req.body;
  
  // 2. Vérifier les champs requis
  if (!title || !description || !category || !address || !city || !latitude || !longitude) {
    return res.status(400).json({ error: 'Données requises manquantes' });
  }
  
  // 3. Obtenir une connexion DB
  const connection = await pool.getConnection();
  const reportId = uuidv4(); // Générer un ID unique
  
  // 4. Convertir les fichiers en Base64
  let imageDataUrl = image_url;
  let audioDataUrl = audio_url;
  
  if (req.files.image_url && req.files.image_url[0]) {
    const imageBuffer = req.files.image_url[0].buffer;
    const mimeType = req.files.image_url[0].mimetype;
    imageDataUrl = `data:${mimeType};base64,${imageBuffer.toString('base64')}`;
  }
  
  if (req.files.audio_url && req.files.audio_url[0]) {
    const audioBuffer = req.files.audio_url[0].buffer;
    const mimeType = req.files.audio_url[0].mimetype;
    audioDataUrl = `data:${mimeType};base64,${audioBuffer.toString('base64')}`;
  }
  
  // 5. Insérer dans la base de données
  await connection.query(
    `INSERT INTO reports (
      id, user_id, title, description, category, status,
      address, city, latitude, longitude, image_url, audio_url
    ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`,
    [
      reportId, 
      req.user.id, // ID depuis le token JWT
      title, 
      description, 
      category, 
      address, 
      city, 
      latitude, 
      longitude, 
      imageDataUrl, 
      audioDataUrl
    ]
  );
  
  // 6. Récupérer le signalement créé
  const [reports] = await connection.query(
    'SELECT * FROM reports WHERE id = ?',
    [reportId]
  );
  
  await connection.release();
  
  // 7. Retourner la réponse
  res.status(201).json({
    success: true,
    message: 'Signalement créé',
    report: reports[0]
  });
});
```

---

## 📊 Workflow après soumission

### Cycle de vie d'un signalement

```
1. Citizen soumet le formulaire
   ↓
2. Backend crée le signalement avec statut = "pending"
   ↓
3. Stockage en base de données MySQL
   ↓
4. Retour au frontend → Succès
   ↓
5. Redirection vers /mes-signalements
   ↓
6. Le signalement apparaît dans "Mes Signalements" ✅
   ↓
7. NON visible sur /signalements (page publique) ❌
   ↓
8. SuperAdmin modère le signalement
   ├─ Confirme → "confirmed" → Visible publiquement ✅
   ├─ En cours → "in_progress" → Visible publiquement ✅
   ├─ Résolu → "resolved" → Visible publiquement ✅
   └─ Rejeté → "rejected" → NON visible publiquement ❌
```

---

## ❌ Cas d'erreur

### Erreur 1 : Utilisateur non connecté

**Symptôme** : Message "Vous devez être connecté pour signaler un problème"

**Cause** : `user` est null dans `useCitizenAuth()`

**Solution** : Redirection vers `/connexion`

```typescript
if (!user) {
  return (
    <Card>
      <CardContent>
        <p>Vous devez être connecté pour signaler un problème.</p>
        <Button onClick={() => navigate("/connexion")}>Se connecter</Button>
      </CardContent>
    </Card>
  );
}
```

---

### Erreur 2 : Token manquant

**Symptôme** : Toast "Vous devez être connecté pour signaler"

**Cause** : `token` est null ou undefined

**Solution** : Vérifier le localStorage
```javascript
localStorage.getItem('citizen_token'); // Doit contenir le JWT
```

---

### Erreur 3 : Fichier trop lourd

**Symptôme** : Toast "Fichier trop lourd ! La taille maximale est de 5MB"

**Cause** : Image ou audio > 5MB

**Solution** : Compresser le fichier avant l'upload

---

### Erreur 4 : Géolocalisation refusée

**Symptôme** : Toast "Impossible d'obtenir votre position"

**Cause** : L'utilisateur a refusé l'accès à la localisation

**Solution** : Sélectionner manuellement sur la carte ou choisir une ville

---

### Erreur 5 : Microphone non disponible

**Symptôme** : Toast "Impossible d'accéder au microphone"

**Cause** : L'utilisateur a refusé l'accès au micro ou matériel manquant

**Solution** : Utiliser le mode "Texte" à la place

---

### Erreur 6 : Backend non accessible

**Symptôme** : Toast "Erreur lors de l'envoi" ou message d'erreur du serveur

**Cause** : Serveur backend éteint ou erreur réseau

**Solution** : Vérifier que le serveur tourne sur `http://localhost:3001`

```bash
cd server
npm start
```

---

### Erreur 7 : Champs manquants

**Symptôme** : Toast "Veuillez remplir tous les champs obligatoires"

**Cause** : Catégorie ou ville non sélectionnée

**Solution** : Remplir tous les champs marqués avec *

---

## 🎨 Interface utilisateur

### Sections du formulaire

```
┌─────────────────────────────────────────────┐
│  📝 Signaler un problème                    │
│  Aidez à améliorer votre ville...           │
├─────────────────────────────────────────────┤
│  Titre du problème *                        │
│  [________________________________]         │
├─────────────────────────────────────────────┤
│  Catégorie *          │  Ville *            │
│  [🛣️ Routes...    ▼]  │  [Cotonou      ▼]   │
├─────────────────────────────────────────────┤
│  Description *                              │
│  [✏️ Texte] [🎤 Audio]                      │
│  ┌───────────────────────────────────────┐  │
│  │                                       │  │
│  │  Décrivez le problème en détail...    │  │
│  │                                       │  │
│  └───────────────────────────────────────┘  │
├─────────────────────────────────────────────┤
│  📍 Localisation du signalement             │
│  Quartier *                                 │
│  [Fidjrossè                        ▼]       │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │                                       │  │
│  │         [CARTE INTERACTIVE]           │  │
│  │                                       │  │
│  └───────────────────────────────────────┘  │
│                                             │
│  [📍 Géolocalisation auto.]                 │
│                                             │
│  📍 Position actuelle :                     │
│  Latitude: 6.3703, Longitude: 2.3912        │
│  Ville: Cotonou • Quartier: Fidjrossè       │
├─────────────────────────────────────────────┤
│  Photo                                      │
│  ┌───────────────────────────────────────┐  │
│  │                                       │  │
│  │          📷                           │  │
│  │    Cliquez pour ajouter une photo     │  │
│  │                                       │  │
│  └───────────────────────────────────────┘  │
├─────────────────────────────────────────────┤
│  [📤 Envoyer le signalement]                │
└─────────────────────────────────────────────┘
```

---

## 🔐 Sécurité

### Authentification

1. **Token JWT** requis dans le header `Authorization: Bearer <token>`
2. **Middleware `authenticateToken`** vérifie la validité du token
3. **User ID** extrait du token pour lier le signalement à l'utilisateur

### Validation des données

1. **Frontend** : Validation React avant l'envoi
2. **Backend** : Validation des champs requis
3. **Taille fichiers** : Max 5MB pour image et audio
4. **Type fichiers** : Image (image/*), Audio (audio/webm)

### Protection CSRF

- Token JWT dans le header (pas de cookies)
- Pas de risque CSRF avec Bearer token

---

## 📱 Responsive Design

### Desktop (> 1024px)
- Formulaire centré, max-width: 42rem
- Grille 2 colonnes pour catégorie/ville
- Carte hauteur: 350px

### Tablet (768px - 1024px)
- Grille 2 colonnes maintenue
- Marges réduites

### Mobile (< 768px)
- Grille passe en 1 colonne
- Carte hauteur adaptative
- Boutons pleine largeur

---

## 🧪 Tester le formulaire

### Test 1 : Soumission minimale

1. Se connecter en citoyen
2. Aller sur `/signaler`
3. Remplir uniquement :
   - Titre : "Test"
   - Catégorie : "Routes dégradées"
   - Ville : "Cotonou"
   - Description : "Description test"
4. Cliquer sur "Envoyer"
5. ✅ Vérifier : Redirection vers `/mes-signalements`

### Test 2 : Avec photo et localisation

1. Remplir tous les champs
2. Ajouter une photo (< 5MB)
3. Cliquer sur "Géolocalisation auto."
4. Soumettre
5. ✅ Vérifier : Coordonnées GPS dans la réponse

### Test 3 : Avec audio

1. Remplir les champs de base
2. Cliquer sur "🎤 Audio"
3. Enregistrer une description vocale
4. Soumettre
5. ✅ Vérifier : Audio enregistré et envoyé

### Test 4 : Validation des erreurs

1. Laisser des champs vides
2. Essayer d'uploader un fichier > 5MB
3. Refuser l'accès au microphone
4. ✅ Vérifier : Messages d'erreur appropriés

---

## 📈 Métriques et analytics

### Données collectées

| Métrique | Description |
|----------|-------------|
| **Temps de remplissage** | Temps moyen pour soumettre un signalement |
| **Taux de completion** | % de formulaires complétés vs abandonnés |
| **Mode description** | % texte vs audio |
| **Avec photo** | % de signalements avec photo |
| **Localisation** | % avec GPS précis vs ville uniquement |

---

## 🎯 Bonnes pratiques

### Pour les utilisateurs

1. ✅ **Toujours ajouter une photo** si possible (preuve visuelle)
2. ✅ **Être précis dans la description** (détails importants)
3. ✅ **Utiliser la géolocalisation** pour une position exacte
4. ✅ **Sélectionner le quartier** pour faciliter l'intervention
5. ✅ **Vérifier les informations** avant de soumettre

### Pour les développeurs

1. ✅ **Toujours valider côté backend** (pas seulement frontend)
2. ✅ **Gérer les erreurs réseau** (timeout, serveur éteint)
3. ✅ **Limiter la taille des fichiers** (éviter surcharge serveur)
4. ✅ **Utiliser des IDs uniques** (UUID pour les signalements)
5. ✅ **Logger les erreurs** pour le debugging

---

**Généré le** : 14 avril 2026  
**Version** : 1.0  
**Status** : ✅ Documentation complète du formulaire de signalement
