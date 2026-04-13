# 🇧🇯 Urban Benin229 - Système de Signalement Urbain

## 🎯 Présentation du Projet

**Urban Benin229** est une plateforme citoyenne permettant aux habitants du Bénin de signaler les problèmes urbains (routes dégradées, éclairage public, inondations, etc.) et de suivre leur résolution.

---

## ✨ Fonctionnalités Principales

### **1. Signalements Citoyens**
- ✅ Créer un signalement avec photo et description audio/texte
- ✅ Géolocalisation précise (ville + quartier + coordonnées GPS)
- ✅ Suivi en temps réel des signalements
- ✅ Système de votes pour prioriser les problèmes

### **2. Carte Interactive**
- ✅ Visualisation de tous les signalements sur une carte
- ✅ Filtrage par ville, catégorie et statut
- ✅ Affichage détaillé de chaque signalement

### **3. Dashboard**
- ✅ Statistiques en temps réel
- ✅ Répartition par catégorie et ville
- ✅ Taux de résolution des signalements

### **4. Authentification**
- ✅ Inscription/Connexion sécurisée
- ✅ Profils utilisateurs
- ✅ Historique des signalements par utilisateur

---

## 🗺️ Nouveau Système de Localisation (Dernière Mise à Jour)

### **Fonctionnalités Ajoutées :**

#### **1. Double Mode de Description**
- ✏️ **Mode Texte** : Saisie libre de la description
- 🎤 **Mode Audio** : Enregistrement vocal direct
- 🔄 Bascule exclusive entre les deux modes

#### **2. Localisation Intelligente**
- 📍 **Sélection de ville** : Liste déroulante avec 77 villes du Bénin
- 🏘️ **Sélection de quartier** : Affichage dynamique selon la ville
- 🗺️ **Carte interactive** : Affiche TOUS les quartiers avec marqueurs
- 🧭 **Géolocalisation GPS** : Positionnement automatique précis

#### **3. Interface Utilisateur**
```
Structure du formulaire :
1. Titre du problème
2. Catégorie + Ville (côte à côte)
3. Description (Texte ou Audio)
4. Section "Localisation" (encadré coloré)
   - Champ Quartier (si disponible)
   - Carte avec tous les quartiers affichés
5. Informations GPS
6. Photo (optionnel)
7. Bouton d'envoi
```

---

## 📊 Données Techniques

### **Couverture Géographique**
- **77 villes** béninoises référencées
- **~200 quartiers** listés avec coordonnées GPS
- **12 départements** couverts
- **Précision GPS** : 6 décimales (~10cm)

### **Villes Principales avec Quartiers**
| Ville | Nombre de Quartiers | Exemples |
|-------|---------------------|----------|
| Cotonou | 11 | Ganhi, Jonquet, Patte d'Oie... |
| Porto-Novo | 6 | Centre-ville, Djougou, Kpandji... |
| Abomey-Calavi | 6 | Calavi Centre, Godomey, Kouto... |
| Parakou | 5 | Centre-ville, Banikoura, Pétréma... |

---

## 🛠️ Stack Technique

### **Frontend**
- ⚛️ **React 18** avec TypeScript
- 🚀 **Vite** pour le build
- 🎨 **Tailwind CSS** pour le styling
- 🗺️ **Leaflet** pour les cartes interactives
- 🎭 **Radix UI** pour les composants accessibles
- 🔔 **Sonner** pour les notifications toast

### **Backend**
- 🟢 **Node.js** + Express
- 💾 **MySQL** comme base de données
- 🔐 **JWT** pour l'authentification
- 📸 **Multer** pour l'upload de fichiers
- 🔒 **Bcrypt** pour le hachage des mots de passe

### **Architecture**
```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│  Frontend   │ ←→   │   Backend    │ ←→   │   MySQL     │
│  React+TS   │ HTTP │ Express API  │ SQL  │   Database  │
└─────────────┘      └──────────────┘      └─────────────┘
```

---

## 📁 Structure du Projet

```
urban-benin229-main/
├── src/
│   ├── components/
│   │   ├── map/
│   │   │   ├── MapView.tsx              # Carte principale
│   │   │   └── LocationPickerMap.tsx    # Sélecteur de position ✅ NOUVEAU
│   │   ├── reports/
│   │   │   └── ReportForm.tsx           # Formulaire mis à jour ✅
│   │   └── ui/                          # Composants shadcn/ui
│   ├── data/
│   │   ├── beninCities.ts               # 77 villes + quartiers ✅ NOUVEAU
│   │   └── beninLocations.ts            # Coordonnées GPS
│   ├── pages/
│   │   ├── Signaler.tsx                 # Page de signalement
│   │   ├── Signalements.tsx             # Liste des signalements
│   │   ├── Carte.tsx                    # Vue carte
│   │   └── ...
│   └── hooks/                           # Hooks personnalisés
├── server/
│   └── server.js                        # Backend Express
└── Documentation/
    ├── LOCALIZATION_GUIDE.md            # Guide de localisation
    ├── VISUAL_GUIDE.md                  # Guide visuel
    ├── DEMO_GUIDE.md                    # Scénario de démo
    ├── CORRECTIONS_SUMMARY.md           # Résumé des corrections
    └── BUGFIXES.md                      # Corrections d'erreurs
```

---

## 🚀 Installation et Démarrage

### **Prérequis**
- Node.js >= 18.x
- MySQL >= 8.x
- npm ou yarn

### **1. Installation Frontend**
```bash
npm install
npm run dev
# → http://localhost:8081
```

### **2. Installation Backend**
```bash
cd server
npm install
npm run dev
# → http://localhost:3001
```

### **3. Configuration Base de Données**
```bash
# Dans le dossier server
cp .env.example .env
# Modifier les paramètres MySQL
mysql -u root -p < cityfix_benin.sql
```

---

## 📖 Guides Utilisateurs

### **Pour les Citoyens**
1. **Créer un compte** → `/inscription`
2. **Se connecter** → `/connexion`
3. **Signaler un problème** → `/signaler`
4. **Voir ses signalements** → `/mes-signalements`

### **Pour les Autorités**
1. **Dashboard municipal** → `/dashboard/municipal`
2. **Gérer les signalements** → Changer le statut
3. **Statistiques** → Vue d'ensemble

### **Pour les Superadmins**
1. **Dashboard global** → `/dashboard/superadmin`
2. **Gestion des demandes** → Valider les dirigeants
3. **Administration** → Utilisateurs, statistiques

---

## 🎯 Fonctionnalités Clés Détaillées

### **Formulaire de Signalement**

#### **Champs Obligatoires :**
- ✅ Titre du problème
- ✅ Catégorie (8 types disponibles)
- ✅ Ville (parmi 77 communes)
- ✅ Quartier (selon ville choisie)
- ✅ Description (texte ou audio)
- ✅ Position GPS (automatique ou manuelle)

#### **Champs Optionnels :**
- 📷 Photo (max 5MB)
- 🎙️ Note audio (max 5MB, format webm)

#### **Validation :**
- Tous les champs obligatoires vérifiés
- Taille des fichiers contrôlée
- Coordonnées GPS validées
- Toast notifications pour feedback

---

### **Système de Géolocalisation**

#### **Triple Mode de Sélection :**

**1. Via la Liste Déroulante**
```
Ville → Quartier → Coordonnées GPS automatiques
```

**2. Via la Carte Interactive**
```
Clic sur la carte → Marqueur vert → GPS mis à jour
```

**3. Via Géolocalisation GPS**
```
Bouton "Géolocalisation auto." → Position actuelle → Marqueur sur carte
```

#### **Affichage sur la Carte :**
- 🏘️ Marqueurs bleus = Quartiers disponibles
- 📍 Marqueur vert = Position sélectionnée
- Popup au clic = Nom du quartier
- Zoom automatique = Cadre tous les quartiers

---

## 📊 Base de Données

### **Table `reports` (Signalements)**
```sql
CREATE TABLE reports (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36),
  title VARCHAR(255),
  description TEXT,
  category ENUM('road', 'lighting', 'flood', ...),
  status ENUM('reported', 'in_progress', 'resolved', 'rejected'),
  city VARCHAR(100),
  address VARCHAR(255),        -- Contient le nom du quartier
  latitude DECIMAL(10, 8),     -- Précision 6 décimales
  longitude DECIMAL(11, 8),    -- Précision 6 décimales
  image_url TEXT,              -- Image en Base64
  audio_url TEXT,              -- Audio en Base64
  votes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔐 Sécurité

### **Authentification**
- ✅ Mots de passe hashés avec bcrypt (10 rounds)
- ✅ Tokens JWT avec expiration (7 jours)
- ✅ Middleware d'authentification sur routes protégées
- ✅ Rôles utilisateurs (citizen, director, admin, superadmin)

### **Validation des Données**
- ✅ Vérification côté serveur
- ✅ Sanitization des inputs
- ✅ Protection contre injections SQL
- ✅ CORS configuré

---

## 📱 Responsive Design

### **Mobile (< 640px)**
- Champs empilés verticalement
- Carte pleine largeur
- Boutons tactiles larges
- Navigation simplifiée

### **Desktop (> 640px)**
- Layout en grille optimisé
- Cartes et tableaux enrichis
- Sidebar de navigation
- Dashboard complet

---

## 🎨 Améliorations Futures

### **Court Terme**
- [ ] Coordonnées GPS précises par quartier
- [ ] Polygones de délimitation des quartiers
- [ ] Recherche automatique avec autocomplete
- [ ] Calcul d'itinéraire depuis position utilisateur

### **Moyen Terme**
- [ ] Notifications push
- [ ] Application mobile native
- [ ] Analyse prédictive des problèmes
- [ ] Intégration APIs municipales

### **Long Terme**
- [ ] IA pour catégorisation automatique
- [ ] Détection automatique depuis photos
- [ ] Extension autres pays africains
- [ ] Dashboard analytics avancé

---

## 👥 Équipe et Contribution

### **Développeurs**
- Full Stack Developer : [Votre nom]
- UI/UX Designer : [Nom]
- Project Manager : [Nom]

### **Comment Contribuer**
1. Forker le projet
2. Créer une branche feature
3. Commiter les changements
4. Push vers la branche
5. Ouvrir une Pull Request

---

## 📄 Licence

Ce projet est développé pour **Urban Benin229** dans le cadre de l'amélioration de la gestion urbaine au Bénin.

---

## 📞 Contact

- 📧 Email : contact@urbanbenin229.bj
- 🌐 Site Web : www.urbanbenin229.bj
- 📍 Adresse : Cotonou, Bénin

---

## 🙏 Remerciements

- Ministère de l'Urbanisme du Bénin
- Municipalités partenaires
- Communauté open-source
- Contributeurs bénévoles

---

## 📈 Statistiques du Projet (à date)

| Métrique | Valeur |
|----------|--------|
| Villes couvertes | 77 |
| Quartiers listés | ~200 |
| Catégories | 8 |
| Utilisateurs actifs | - |
| Signalements créés | - |
| Taux de résolution | - |

---

**Développé avec ❤️ pour le Bénin** 🇧🇯  
*Améliorez votre ville, un signalement à la fois*
