# 📘 Documentation Complète - Espace Citoyen CityFix Bénin

## 📋 Table des matières
1. [Vue d'ensemble](#vue-densemble)
2. [Architecture d'authentification](#architecture-dauthentification)
3. [Pages principales](#pages-principales)
4. [Composants liés aux citoyens](#composants-liés-aux-citoyens)
5. [Hooks et gestion d'état](#hooks-et-gestion-détat)
6. [Types et interfaces](#types-et-interfaces)
7. [Routes et navigation](#routes-et-navigation)
8. [Fonctionnalités clés](#fonctionnalités-clés)

---

## 🎯 Vue d'ensemble

L'espace citoyen est la partie principale de l'application CityFix Bénin, destinée aux utilisateurs réguliers (citoyens et administrateurs municipaux). Il permet de :
- Signaler des problèmes urbains
- Consulter la carte des signalements
- Suivre l'état des signalements
- Gérer son profil
- Voter pour les signalements

### Rôles citoyens
- **citizen** : Utilisateur standard qui peut signaler des problèmes
- **municipal_admin** : Administrateur municipal qui peut gérer les signalements de sa zone

---

## 🔐 Architecture d'authentification

### Fichier principal : `src/hooks/useCitizenAuth.tsx`

**Provider** : `CitizenAuthProvider`
**Hook** : `useCitizenAuth()`

#### Fonctionnalités
- **signIn(email, password)** : Connexion via l'API backend
- **signUp(email, password, fullName)** : Inscription d'un nouveau citoyen
- **signOut()** : Déconnexion (efface uniquement les clés citizen)

#### Stockage local (isolé de l'admin)
```typescript
const KEYS = {
  TOKEN: "citizen_token",
  USER:  "citizen_user",
  ROLE:  "citizen_role",
};
```

#### Interface CitizenUser
```typescript
interface CitizenUser {
  id: string;
  email: string;
  full_name?: string;
  role?: "citizen" | "municipal_admin";
  phone?: string;
  city?: string;
  avatar_url?: string;
}
```

#### Sécurité
- Bloque les comptes `super_admin` (doivent utiliser l'espace admin)
- Stockage isolé dans localStorage (ne touche jamais aux clés admin)
- Gestion de session séparée

---

## 📄 Pages principales

### 1. **Page d'accueil** - `src/pages/Index.tsx`

**Route** : `/`

#### Contenu
- **Hero Section** : Texte animé avec RotatingText ("unis", "solidaires", "collectivement"...)
- **Statistiques** : StatsCards affichant les chiffres clés
- **Fonctionnalités** : 4 cartes explicatives
  - Signalement facile
  - Traitement rapide
  - Suivi transparent
  - Statistiques
- **Signalements récents** : Les 6 derniers signalements (triés par date)
- **Call-to-Action** : Invitation à rejoindre la communauté
- **Témoignages** : 3 témoignages d'utilisateurs (Marie K., Jean-Paul D., Amina S.)
- **FAQ** : 3 questions fréquentes avec icônes

#### Animations
- ScrollReveal pour les sections
- StaggerContainer pour les éléments en grille
- Framer Motion pour les animations au scroll

---

### 2. **Page de connexion** - `src/pages/Connexion.tsx`

**Route** : `/connexion`

#### Types d'utilisateurs
1. **Utilisateur Simple (Citoyen)**
   - Connexion (email + mot de passe)
   - Inscription (nom + email + mot de passe)

2. **Dirigeant / Administrateur**
   - Connexion (utilise le même formulaire que citoyen)
   - Demande de compte avec :
     - Nom et prénom
     - Email professionnel
     - Mot de passe
     - Catégorie d'intervention (routes, éclairage, déchets, eau...)
     - Département (12 départements du Bénin)
     - Commune/Ville (filtrée par département)

#### Fonctionnalités
- Sélection du type de compte (modal de choix)
- Onglets Connexion/Inscription
- Modal de confirmation pour les demandes de compte dirigeant
- Validation des formulaires
- Intégration avec `useCitizenAuth`

---

### 3. **Page de signalement** - `src/pages/Signaler.tsx`

**Route** : `/signaler`

#### Composant principal
- Utilise `ReportForm` pour le formulaire complet

#### Fonctionnalités du formulaire (`src/components/reports/ReportForm.tsx`)
- **Titre** du problème
- **Catégorie** (8 catégories disponibles)
- **Ville** (villes du Bénin)
- **Quartier** (filtré par ville)
- **Description** (2 modes) :
  - Mode texte : zone de texte classique
  - Mode audio : enregistrement vocal avec MediaRecorder
- **Localisation GPS** :
  - Géolocalisation automatique
  - Carte interactive (LocationPickerMap)
  - Sélection manuelle sur la carte
- **Photo** : Upload d'image (max 5MB)
- **Audio** : Enregistrement vocal (max 5MB)

#### Contrôles
- Vérification de connexion requise
- Validation des champs obligatoires
- Taille max des fichiers (5MB)
- Feedback avec toast notifications

---

### 4. **Liste des signalements** - `src/pages/Signalements.tsx`

**Route** : `/signalements`

#### Fonctionnalités
- **Filtres** :
  - Recherche par texte (titre, description, ville)
  - Filtrage par catégorie
  - Filtrage par statut
  - Bouton de réinitialisation
- **Affichage** : Grille de ReportCard
- **Compteur** : Nombre de résultats
- **Lien vers la carte** : Bouton "Voir sur la carte"

#### Stati disponibles
- Signalé (reported)
- En cours (in_progress)
- Résolu (resolved)
- Rejeté (rejected)

---

### 5. **Dashboard Citoyen** - `src/pages/Dashboard.tsx`

**Route** : `/dashboard`

#### Rôle : Citizen
**Menu latéral** :
1. **Vue d'ensemble** (`overview`)
   - StatsCards avec statistiques
   - Graphiques (BarChart par catégorie, PieChart par statut)
   - Tableau des signalements récents
2. **Mes Signalements** (`reports`)
   - Composant `MesSignalements`
3. **Mon Profil** (`profile`)
   - Composant `MonProfil`
4. **Paramètres** (`settings`)
   - Composant `Parametres`
5. **Aide & Support** (`help`)
   - Composant `AideSupport`

#### Rôle : Municipal Admin
**Menu latéral** :
1. **Vue d'ensemble** : DashboardMunicipalAdmin
2. **Signalements** : MesSignalements
3. **Mon Profil** : MonProfil
4. **Paramètres** : Parametres

#### Design
- Sidebar fixe à gauche (desktop)
- Navigation mobile avec select
- Contenu scrollable
- Graphiques Recharts

---

### 6. **Détail d'un signalement** - `src/pages/ReportDetail.tsx`

**Route** : `/signalements/:id`

#### Contenu
- Image du signalement
- Titre et description
- Statut (StatusBadge)
- Catégorie et ville
- Localisation GPS
- Système de votes
- Section commentaires
- Lecteur audio (si disponible)

---

### 7. **Carte interactive** - `src/pages/Carte.tsx`

**Route** : `/carte`

#### Fonctionnalités
- Affichage des signalements sur une carte
- Marqueurs interactifs
- Filtrage par statut/catégorie
- Zoom sur les zones

---

## 🧩 Composants liés aux citoyens

### Layout

#### `src/components/layout/Layout.tsx`
Structure principale avec :
- Header
- Main content
- Footer
- BottomNav (mobile)

#### `src/components/layout/Header.tsx`
- Logo CityFix Bénin
- Navigation (différente selon connexion)
- Affichage du nom utilisateur
- **Badge de rôle** :
  - 👥 CITOYEN (vert)
  - 🏛️ MUNICIPAL ADMIN (violet)
  - 🛡️ SUPER ADMIN (rouge - ne devrait pas apparaître ici)
- Bouton déconnexion

#### `src/components/layout/BottomNav.tsx`
Navigation mobile avec 5 onglets :
1. Accueil
2. Carte
3. **Signaler** (bouton central surélevé)
4. Signalements
5. Connexion/Profil

---

### Système de signalement

#### `src/components/reports/ReportForm.tsx`
Formulaire complet de création de signalement (détaillé plus haut)

#### `src/components/reports/ReportCard.tsx`
Carte d'affichage d'un signalement dans les listes :
- Image (si disponible)
- Badge statut et catégorie
- Titre et description (tronqués)
- Indicateur audio (🎤)
- Lecteur audio intégré
- Localisation
- Votes (bouton interactif)
- Nombre de commentaires
- Date relative ("il y a 2 jours")

#### `src/components/reports/StatusBadge.tsx`
Badge coloré selon le statut :
- Signalé → Jaune
- En cours → Bleu
- Résolu → Vert
- Rejeté → Rouge

#### `src/components/reports/StatsCards.tsx`
Cartes de statistiques :
- Total signalements
- En cours
- Résolus
- Votes totaux

---

### Système de commentaires

#### `src/components/comments/CommentForm.tsx`
Formulaire d'ajout de commentaire

#### `src/components/comments/CommentItem.tsx`
Affichage d'un commentaire individuel

#### `src/components/comments/CommentsList.tsx`
Liste de tous les commentaires d'un signalement

---

### Composants de protection

#### `src/components/ProtectedRoute.tsx`
Protège les routes nécessitant une authentification citizen
```typescript
const { user, loading } = useCitizenAuth();
```

#### `src/components/SessionConflictDetector.tsx`
Détecte les sessions multiples (citizen + admin) et propose de :
- Garder la session citoyenne
- Fermer la session citoyenne

---

## 🪝 Hooks et gestion d'état

### `useCitizenAuth()`
**Fichier** : `src/hooks/useCitizenAuth.tsx`

Contexte d'authentification citoyen avec :
- `user` : Données utilisateur
- `role` : Rôle actuel
- `token` : Token JWT
- `loading` : État de chargement
- `signIn()` : Connexion
- `signUp()` : Inscription
- `signOut()` : Déconnexion

### `useReportsBackend()`
**Fichier** : `src/hooks/useReportsBackend.ts`

Récupération des signalements depuis l'API backend avec React Query

### `useReports()`
**Fichier** : `src/hooks/useReports.ts`

Hook pour gérer les signalements (probablement un wrapper)

### `useVote()`
**Fichier** : `src/hooks/useVote.ts`

Gestion du système de votes :
- `hasVoted` : Booléen
- `toggleVote()` : Voter/annuler
- `isLoading` : État de chargement

### `useComments()`
**Fichier** : `src/hooks/useComments.ts`

Gestion des commentaires (ajout, suppression, liste)

---

## 📐 Types et interfaces

### `src/types/report.ts`

#### ReportCategory
```typescript
type ReportCategory = 
  | "road"        // Routes 🛣️
  | "lighting"    // Éclairage 💡
  | "waste"       // Déchets 🗑️
  | "water"       // Eau 💧
  | "electricity" // Électricité ⚡
  | "sanitation"  // Assainissement 🚰
  | "other";      // Autre 📌
```

#### ReportStatus
```typescript
type ReportStatus = 
  | "reported"     // Signalé
  | "in_progress"  // En cours
  | "resolved"     // Résolu
  | "rejected";    // Rejeté
```

#### Report Interface
```typescript
interface Report {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  status: ReportStatus;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
  audioUrl?: string;
  votes: number;
  commentsCount: number;
  createdAt: string;
  userId: string;
}
```

---

## 🗺️ Routes et navigation

### Routes Citizens (dans `src/App.tsx`)

```typescript
<Route path="/*" element={
  <CitizenAuthProvider>
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/signaler" element={<Signaler />} />
      <Route path="/carte" element={<Carte />} />
      <Route path="/signalements" element={<Signalements />} />
      <Route path="/signalements/:id" element={<ReportDetail />} />
      <Route path="/mes-signalements" element={<MesSignalements />} />
      <Route path="/mes-signalements/:id" element={<MonSignalementDetail />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/connexion" element={<Connexion />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </CitizenAuthProvider>
} />
```

### Navigation dans le Header
- **Non connecté** : Accueil, Carte, Signalements
- **Connecté** : + Dashboard, Signaler

### Navigation mobile (BottomNav)
Toujours visible : Accueil, Carte, Signaler, Signalements, Profil

---

## ⚡ Fonctionnalités clés

### 1. Système de signalement complet
- Photo + Audio + Texte
- Géolocalisation GPS
- Carte interactive
- Catégories multiples
- Quartiers par ville

### 2. Authentification sécurisée
- Stockage isolé (citizen_token, citizen_user, citizen_role)
- Séparation totale avec SuperAdmin
- Détection de conflits de session
- Blocage des super_admin dans l'espace citoyen

### 3. Dashboard adaptatif
- Interface différente selon le rôle (citizen vs municipal_admin)
- Graphiques interactifs (Recharts)
- Sidebar fixe (desktop) / select (mobile)
- Sous-pages complètes (profil, paramètres, aide)

### 4. Système social
- Votes sur les signalements
- Commentaires
- Suivi en temps réel
- Statistiques publiques

### 5. UX/UI moderne
- Animations Framer Motion
- ScrollReveal
- RotatingText
- Design responsive
- Mode mobile optimisé (bottom navigation)

### 6. Données géographiques
- 12 départements du Bénin
- Communes associées
- Quartiers par ville
- Coordonnées GPS

---

## 🗂️ Structure des fichiers

```
src/
├── pages/
│   ├── Index.tsx                    # Page d'accueil
│   ├── Connexion.tsx                # Page de connexion/inscription
│   ├── Signaler.tsx                 # Page de signalement
│   ├── Signalements.tsx             # Liste des signalements
│   ├── ReportDetail.tsx             # Détail d'un signalement
│   ├── Carte.tsx                    # Carte interactive
│   ├── Dashboard.tsx                # Dashboard principal
│   └── dashboard/
│       ├── MesSignalements.tsx      # Mes signalements
│       ├── MonSignalementDetail.tsx # Détail d'un de mes signalements
│       ├── MonProfil.tsx            # Profil utilisateur
│       ├── Parametres.tsx           # Paramètres
│       ├── AideSupport.tsx          # Aide et support
│       └── municipal/
│           └── Dashboard.tsx        # Dashboard municipal admin
│
├── components/
│   ├── layout/
│   │   ├── Layout.tsx               # Layout principal
│   │   ├── Header.tsx               # En-tête avec navigation
│   │   ├── BottomNav.tsx            # Navigation mobile
│   │   └── Footer.tsx               # Pied de page
│   ├── reports/
│   │   ├── ReportForm.tsx           # Formulaire de signalement
│   │   ├── ReportCard.tsx           # Carte de signalement
│   │   ├── StatsCards.tsx           # Cartes de statistiques
│   │   └── StatusBadge.tsx          # Badge de statut
│   ├── comments/
│   │   ├── CommentForm.tsx          # Formulaire commentaire
│   │   ├── CommentItem.tsx          # Élément commentaire
│   │   └── CommentsList.tsx         # Liste des commentaires
│   ├── ProtectedRoute.tsx           # Protection de route
│   └── SessionConflictDetector.tsx  # Détection conflits session
│
├── hooks/
│   ├── useCitizenAuth.tsx           # Authentification citoyen
│   ├── useReports.ts                # Gestion signalements
│   ├── useReportsBackend.ts         # API signalements
│   ├── useVote.ts                   # Système de votes
│   └── useComments.ts               # Gestion commentaires
│
├── types/
│   └── report.ts                    # Types TypeScript
│
├── data/
│   ├── beninCities.ts               # Villes du Bénin
│   └── beninLocations.ts            # Départements et communes
│
└── integrations/
    └── api/
        └── client.ts                # Client API backend
```

---

## 🔗 API Backend

### Endpoints utilisés

**Authentification**
- `POST /auth/signin` - Connexion
- `POST /auth/signup` - Inscription
- `POST /director/signup` - Inscription dirigeant

**Signalements**
- `GET /reports` - Liste des signalements
- `POST /reports` - Créer un signalement
- `GET /reports/:id` - Détail d'un signalement
- `PATCH /reports/:id/status` - Mettre à jour le statut

**Votes**
- `POST /reports/:id/vote` - Voter

**Admin Municipal**
- `GET /admin/director-requests` - Demandes de dirigeants
- `PATCH /admin/director-requests/:id/approve` - Approuver
- `PATCH /admin/director-requests/:id/reject` - Rejeter
- `GET /admin/stats` - Statistiques

---

## 🎨 Design System

### Couleurs de rôles
- **Citoyen** : Dégradé vert (green-400 → emerald-500)
- **Municipal Admin** : Dégradé violet (indigo-500 → purple-500)
- **Super Admin** : Dégradé rouge (red-500 → pink-600)

### Statuts (couleurs)
- **Signalé** : Jaune (warning)
- **En cours** : Bleu
- **Résolu** : Vert (success)
- **Rejeté** : Rouge (destructive)

### Animations
- **ScrollReveal** : Apparition au scroll
- **StaggerContainer** : Décalage entre éléments
- **RotatingText** : Textes rotatifs dans le hero
- **Framer Motion** : Animations diverses

---

## 🔒 Sécurité

### Isolation des sessions
- Clés localStorage distinctes :
  - Citizen : `citizen_token`, `citizen_user`, `citizen_role`
  - Admin : `authToken`, `userRole`, `userId`

### Protection des routes
- `ProtectedRoute` pour les pages privées
- Vérification du token dans chaque requête
- Blocage des super_admin dans l'espace citoyen

### Gestion des erreurs
- Toast notifications
- Validation des formulaires
- Gestion des erreurs réseau
- Messages d'erreur explicites

---

## 📱 Responsive Design

### Desktop (≥768px)
- Header complet avec navigation
- Sidebar fixe dans le dashboard
- Grille 3 colonnes pour les signalements

### Mobile (<768px)
- Bottom navigation
- Menu select dans le dashboard
- Grille 1 colonne pour les signalements
- Bouton Signaler surélevé

---

## 🚀 Points d'entrée

### Pour un nouveau citoyen
1. Arrive sur `/` (Index)
2. Clique sur "Signaler un problème" ou "Créer un compte"
3. Redirigé vers `/connexion` pour s'inscrire
4. Après inscription, peut accéder à `/signaler`
5. Peut consulter ses signalements dans `/dashboard`

### Pour un citoyen existant
1. Se connecte via `/connexion`
2. Accède au dashboard `/dashboard`
3. Peut :
   - Créer un signalement
   - Voir ses signalements
   - Modifier son profil
   - Consulter la carte
   - Voter sur d'autres signalements

---

## 📝 Notes importantes

1. **Séparation totale** entre l'espace citoyen et superadmin
2. **Deux providers d'auth distincts** dans App.tsx
3. **API backend** sur `http://localhost:3001`
4. **Supabase** configuré avec fallback pour éviter les erreurs
5. **Support audio** pour les descriptions de signalements
6. **Géolocalisation** intégrée avec carte interactive
7. **12 départements** du Bénin avec communes associées

---

## 🔄 Flux de données

```
Utilisateur
    ↓
Connexion/Inscription (useCitizenAuth)
    ↓
Token JWT stocké (citizen_token)
    ↓
Accès aux pages protégées
    ↓
Création de signalement (ReportForm)
    ↓
Envoi API (FormData avec image/audio)
    ↓
Affichage dans les listes (ReportCard)
    ↓
Votes et commentaires
    ↓
Suivi dans le dashboard
```

---

**Document généré le** : 14 avril 2026  
**Version** : 1.0  
**Auteur** : Analyse automatique du codebase
