# 📘 Documentation Complète - Espace SuperAdmin CityFix Bénin

## 📋 Table des matières
1. [Vue d'ensemble](#vue-densemble)
2. [Architecture d'authentification](#architecture-dauthentification)
3. [Pages SuperAdmin](#pages-superadmin)
4. [Composants SuperAdmin](#composants-superadmin)
5. [Hooks et gestion d'état](#hooks-et-gestion-détat)
6. [Routes et navigation](#routes-et-navigation)
7. [API Backend](#api-backend)
8. [Fonctionnalités clés](#fonctionnalités-clés)
9. [Structure des fichiers](#structure-des-fichiers)

---

## 🎯 Vue d'ensemble

L'espace SuperAdmin est le panneau d'administration principal de CityFix Bénin, destiné aux administrateurs supérieurs qui gèrent l'ensemble de la plateforme.

### Rôles et permissions
- **super_admin** : Accès complet à toutes les fonctionnalités d'administration
- Gestion des signalements
- Gestion des utilisateurs (citoyens, municipal admins, directeurs)
- Statistiques globales
- Vue base de données

---

## 🔐 Architecture d'authentification

### Fichier principal : `src/hooks/useSuperAdminAuth.tsx`

**Provider** : `SuperAdminAuthProvider`
**Hook** : `useSuperAdminAuth()`

#### Interface AdminUser
```typescript
interface AdminUser {
  id: string;
  email: string;
  full_name?: string;
}
```

#### Fonctionnalités
- **signIn(email, password)** : Connexion avec vérification du rôle `super_admin`
- **signOut()** : Déconnexion (efface uniquement les clés admin)

#### Stockage local (isolé du citoyen)
```typescript
const KEYS = {
  TOKEN: "admin_token",
  USER:  "admin_user",
  ROLE:  "admin_role",
};
```

#### Sécurité
- Autorise UNIQUEMENT les utilisateurs avec rôle `super_admin`
- Bloque les citoyens et municipal_admins
- Stockage isolé dans localStorage (ne touche jamais aux clés citizen)
- Redirection vers `/superadmin/dashboard` après connexion

---

## 📄 Pages SuperAdmin

### 1. **Page de Login** - `src/pages/superadmin/Login.tsx`

**Route** : `/superadmin` ou `/superadmin/login`

#### Fonctionnalités
- Formulaire de connexion (email + mot de passe)
- Affichage/masquage du mot de passe (Eye/EyeOff)
- Vérification automatique si déjà connecté
- Redirection vers dashboard si authentifié
- Messages d'erreur avec Alert component
- Loader pendant l'authentification
- Design sécurisé avec icône Shield

#### États
- `email`, `password` : Champs du formulaire
- `showPassword` : Toggle visibilité mot de passe
- `error` : Message d'erreur
- `isSubmitting` : État de soumission
- `loading` : Chargement initial

#### UX
- Gradient background (blue → indigo → purple)
- Carte centrée avec shadow
- Bouton avec gradient et icône Shield
- Message "Accès réservé aux administrateurs"

---

### 2. **Dashboard Principal** - `src/pages/superadmin/Dashboard.tsx`

**Route** : `/superadmin/dashboard`

#### Statistiques affichées
1. **Signalements Totaux** (bleu)
2. **En Attente** (orange)
3. **Confirmés** (vert)
4. **Rejetés** (rouge)
5. **Utilisateurs Actifs** (violet)
6. **Municipal Admins** (indigo)
7. **Demandes Directeurs** (teal)
8. **Voir Base de Données** (clic vers /database)

#### Graphiques (Recharts)
- **BarChart** : Évolution des signalements par mois
- **PieChart** : Répartition par statut (En attente, Confirmés, Rejetés)
- **LineChart** : Évolution des inscriptions

#### Actions rapides
- Gérer les Signalements → `/superadmin/signalements`
- Demandes Directeurs → `/superadmin/directeurs`
- Voir Base de Données → `/superadmin/database`

#### Layout
- Sidebar fixe à gauche
- SuperAdminHeader fixe en haut
- Contenu principal scrollable
- Animations fadeInUp, fadeInLeft, fadeInRight
- Grille responsive (md, lg)

---

### 3. **Gestion des Signalements** - `src/pages/superadmin/Signalements.tsx`

**Route** : `/superadmin/signalements`

#### Fonctionnalités
- **Filtrage par statut** :
  - En attente (pending/reported)
  - Validés (confirmed/validated/resolved)
  - Rejetés (rejected)
- **Tableau structuré** avec colonnes :
  - Photo (ou initiale)
  - Titre
  - Description (tronquée)
  - Catégorie
  - Ville
  - Quartier
  - Date
  - Auteur
  - Statut (badge coloré)
  - Actions (Valider, Rejeter, Voir)

#### Actions disponibles
- **Valider** : Change le statut à "confirmed"
- **Rejeter** : Change le statut à "rejected"
- **Voir** : Navigue vers `/superadmin/signalements/:id`

#### Interface
- Dropdown pour filtre
- Bouton Actualiser
- Compteur de résultats
- Lignes alternées (bg-card / bg-muted/30)
- Hover effects

---

### 4. **Détail d'un Signalement** - `src/pages/superadmin/SignalementDetail.tsx`

**Route** : `/superadmin/signalements/:id`

#### Contenu
- Image du signalement
- Titre et description complète
- Informations :
  - Catégorie
  - Ville
  - Quartier
  - Adresse
  - Coordonnées GPS
  - Date de création
  - Auteur
- Statut actuel
- Actions de gestion (Valider/Rejeter)
- Commentaires associés

---

### 5. **Gestion des Directeurs/Agences** - `src/pages/superadmin/Directeurs.tsx`

**Route** : `/superadmin/directeurs` ou `/superadmin/agences`

#### Fonctionnalités
- **Liste des demandes** d'agences de service
- **Filtrage par statut** :
  - En attente (pending)
  - Validé (approved)
  - Rejeté (rejected)

#### Tableau avec colonnes
- Photo/Avatar (ou initiales)
- Nom complet
- Email
- Téléphone
- Catégorie
- Commune
- Date de demande
- Statut (badge)
- Actions (Approuver, Rejeter, Voir)

#### Actions
- **Approuver** : `/admin/director-requests/:id/approve`
- **Rejeter** : `/admin/director-requests/:id/reject`
- **Voir** : Navigue vers `/superadmin/agences/:id`

#### UX
- Mise à jour immédiate de l'UI après action
- Rechargement des données après 500ms
- Toast de confirmation

---

### 6. **Détail d'une Agence** - `src/pages/superadmin/DirecteurDetail.tsx`

**Route** : `/superadmin/agences/:id`

#### Contenu
- Profil complet du directeur
- Informations personnelles
- Catégorie d'intervention
- Zone géographique
- Statut de la demande
- Historique des actions

---

### 7. **Gestion des Utilisateurs** - `src/pages/superadmin/Utilisateurs.tsx`

**Route** : `/superadmin/utilisateurs`

#### Statistiques par rôle
- **Total Utilisateurs** : Tous les utilisateurs
- **Citoyens** : Rôle "citizen"
- **Municipal Admins** : Rôle "municipal_admin"
- **Super Admins** : Rôle "super_admin"

#### Fonctionnalités
- **Cartes cliquables** pour filtrer par rôle
- **Tableau de tous les utilisateurs** avec :
  - Avatar avec initiales
  - Nom complet
  - Email
  - Ville
  - Rôle (badge coloré)
  - Date d'inscription
- **Création d'utilisateur** via modal

#### Modal de création
Champs du formulaire :
- Nom complet *
- Email *
- Mot de passe *
- Rôle * (signalement, agence_de_service, admin)
- Ville (optionnel : Cotonou, Porto-Novo, Parakou, etc.)

#### Interface
- Filtre actif avec anneau bleu
- Bouton "Effacer le filtre"
- Compteur d'utilisateurs
- Lignes alternées dans le tableau

---

### 8. **Liste des Citoyens** - `src/pages/superadmin/Citoyens.tsx`

**Route** : Accessible depuis Utilisateurs

#### Affichage
- Grille de cartes (3 colonnes sur large écran)
- Chaque carte contient :
  - Icône UserCheck (vert)
  - Nom complet
  - Email
  - Ville (si disponible)
  - Date d'inscription

#### Fonctionnalités
- Compteur de citoyens
- Bouton Retour vers Utilisateurs
- Déconnexion
- Message si aucun citoyen

---

### 9. **Liste des Municipal Admins** - `src/pages/superadmin/MunicipalAdmins.tsx`

**Route** : Accessible depuis Utilisateurs

#### Affichage
- Grille de cartes (3 colonnes)
- Chaque carte contient :
  - Icône MapPin (violet)
  - Nom complet
  - Email
  - Ville assignée
  - Date d'inscription
  - Badge "Admin Municipal"

#### Interface similaire à Citoyens
- Couleur violette au lieu de verte
- Même structure de carte

---

### 10. **Statistiques** - `src/pages/superadmin/Statistiques.tsx`

**Route** : `/superadmin/statistiques`

#### Contenu
- Statistiques détaillées
- Graphiques d'évolution
- Analyses par catégorie
- Analyses par ville
- Tendances d'utilisation

---

### 11. **Vue Base de Données** - `src/pages/superadmin/DatabaseView.tsx`

**Route** : `/superadmin/database`

#### Fonctionnalités
- Accès direct aux données brutes
- Visualisation des tables
- Export possible
- Surveillance des données

---

### 12. **Paramètres** - `src/pages/superadmin/Parametres.tsx`

**Route** : `/superadmin/parametres`

#### Contenu
- Configuration du système
- Paramètres de notification
- Gestion des rôles
- Préférences d'affichage

---

## 🧩 Composants SuperAdmin

### 1. **SuperAdminHeader** - `src/components/superadmin/SuperAdminHeader.tsx`

#### Props
```typescript
interface SuperAdminHeaderProps {
  title?: string;
  icon?: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  onMenuClick?: () => void;
  onLogout?: () => void;
}
```

#### Fonctionnalités
- **Titre personnalisable** avec icône
- **Bouton retour** conditionnel
- **Barre de recherche globale** :
  - Recherche debounce (300ms)
  - Recherche signalements et utilisateurs
  - Results dans Command/Popover
  - Navigation vers les détails
- **Bouton déconnexion** avec confirmation
- **AlertDialog** pour confirmer la déconnexion

#### Design
- Gradient background (primary → accent)
- Sticky header (z-50)
- Responsive (cache recherche sur mobile)
- Icônes Lucide

---

### 2. **StatCard** - `src/components/superadmin/StatCard.tsx`

#### Props
```typescript
interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string; // "blue", "green", "orange", "red", "purple", etc.
  onClick?: () => void;
  active?: boolean;
  clickable?: boolean;
}
```

#### Fonctionnalités
- Affiche une statistique avec icône
- Couleur personnalisable
- Option cliquable avec feedback visuel
- État actif avec anneau (ring-4)
- Hover scale effect si cliquable

#### Design
- Card avec shadow
- Header avec titre et icône
- Grande valeur (text-3xl)
- Gradient background pour l'icône

---

## 🪝 Hooks et gestion d'état

### `useSuperAdminAuth()`
**Fichier** : `src/hooks/useSuperAdminAuth.tsx`

Contexte d'authentification SuperAdmin avec :
- `admin` : Données de l'administrateur
- `token` : Token JWT
- `loading` : État de chargement
- `isAuthenticated` : Booléen d'authentification
- `signIn()` : Connexion avec vérification de rôle
- `signOut()` : Déconnexion

### Points importants
- Vérifie que `userRole === "super_admin"`
- Utilise les mêmes endpoints API que citizen (`/auth/signin`)
- Stockage complètement isolé
- Redirection automatique après connexion

---

## 🗺️ Routes et navigation

### Routes SuperAdmin (dans `src/App.tsx`)

```typescript
<Route path="/superadmin/*" element={
  <SuperAdminAuthProvider>
    <Routes>
      <Route path="" element={<SuperAdminLogin />} />
      <Route path="login" element={<SuperAdminLogin />} />
      <Route path="dashboard" element={<SuperAdminDashboard />} />
      <Route path="signalements" element={<SuperAdminSignalements />} />
      <Route path="signalements/:id" element={<SuperAdminSignalementDetail />} />
      <Route path="agences" element={<SuperAdminAgences />} />
      <Route path="agences/:id" element={<SuperAdminAgenceDetail />} />
      <Route path="directeurs" element={<SuperAdminAgences />} />
      <Route path="utilisateurs" element={<SuperAdminUtilisateurs />} />
      <Route path="statistiques" element={<SuperAdminStatistiques />} />
      <Route path="parametres" element={<SuperAdminParametres />} />
      <Route path="database" element={<SuperAdminDatabaseView />} />
    </Routes>
  </SuperAdminAuthProvider>
} />
```

### Navigation typique
```
/superadmin (login)
  ↓
/superadmin/dashboard
  ↓
/superadmin/signalements → /superadmin/signalements/:id
/superadmin/directeurs → /superadmin/agences/:id
/superadmin/utilisateurs
  → /superadmin/utilisateurs/citoyens
  → /superadmin/utilisateurs/municipal-admins
/superadmin/database
/superadmin/statistiques
/superadmin/parametres
```

---

## 🔗 API Backend

### Endpoints utilisés

**Authentification**
- `POST /auth/signin` - Connexion (vérifie rôle super_admin)

**Statistiques**
- `GET /admin/stats` - Statistiques globales

**Signalements**
- `GET /reports` - Liste de tous les signalements
- `PUT /admin/reports/:id/status` - Mettre à jour le statut
- `GET /admin/search?q=query` - Recherche globale

**Directeurs/Agences**
- `GET /admin/director-requests` - Liste des demandes
- `POST /admin/director-requests/:id/approve` - Approuver
- `POST /admin/director-requests/:id/reject` - Rejeter

**Utilisateurs**
- `GET /admin/users` - Liste de tous les utilisateurs
- `POST /admin/users` - Créer un utilisateur
- `GET /admin/users/citizens` - Liste des citoyens
- `GET /admin/users/municipal-admins` - Liste des municipal admins

### Headers requis
```typescript
{
  "Authorization": `Bearer ${token}`,
  "Content-Type": "application/json"
}
```

---

## ⚡ Fonctionnalités clés

### 1. Authentification sécurisée
- Vérification stricte du rôle `super_admin`
- Stockage isolé (admin_token, admin_user, admin_role)
- Détection de session
- Modal de confirmation pour déconnexion

### 2. Gestion complète des signalements
- Liste avec filtres (En attente, Validés, Rejetés)
- Validation/Rejet en un clic
- Vue détaillée
- Recherche globale

### 3. Gestion des utilisateurs
- Vue d'ensemble par rôle
- Filtrage cliquable
- Création d'utilisateurs
- Statistiques en temps réel

### 4. Gestion des agences/directeurs
- Demandes en attente
- Approbation/Rejet
- Suivi par statut
- Détails complets

### 5. Dashboard analytique
- 8 statistiques clés
- 3 graphiques interactifs (Bar, Pie, Line)
- Actions rapides
- Données mockées (prêt pour API réelle)

### 6. Interface moderne
- Gradient backgrounds
- Animations Framer Motion
- Sidebar fixe
- Header fixe avec recherche
- Design responsive
- Badges colorés par statut/rôle

---

## 🗂️ Structure des fichiers

```
src/
├── pages/
│   └── superadmin/
│       ├── Login.tsx                    # Page de connexion
│       ├── Dashboard.tsx                # Dashboard principal avec graphiques
│       ├── Signalements.tsx             # Gestion des signalements
│       ├── SignalementDetail.tsx        # Détail d'un signalement
│       ├── Directeurs.tsx               # Gestion des agences/directeurs
│       ├── DirecteurDetail.tsx          # Détail d'une agence
│       ├── Utilisateurs.tsx             # Gestion des utilisateurs
│       ├── Citoyens.tsx                 # Liste des citoyens
│       ├── MunicipalAdmins.tsx          # Liste des municipal admins
│       ├── Statistiques.tsx             # Statistiques détaillées
│       ├── DatabaseView.tsx             # Vue base de données
│       └── Parametres.tsx               # Paramètres système
│
├── components/
│   └── superadmin/
│       ├── SuperAdminHeader.tsx         # Header avec recherche et déconnexion
│       └── StatCard.tsx                 # Carte statistique
│
├── hooks/
│   └── useSuperAdminAuth.tsx            # Authentification SuperAdmin
│
└── components/
    └── layout/
        └── SuperAdminSidebar.tsx        # Sidebar de navigation (partagée)
```

---

## 🎨 Design System

### Couleurs SuperAdmin
- **Header** : Gradient primary → accent (bleu/indigo)
- **Statuts** :
  - En attente : Jaune (yellow-100/yellow-800)
  - Validé/Confirmé : Vert (green-500/green-100/green-800)
  - Rejeté : Rouge (red-500/red-100/red-800)
  - En cours : Bleu (blue-500)
  - Résolu : Emerald (emerald-500)

### Rôles (badges)
- **Citoyen** : Vert (👥 Citoyen)
- **Municipal Admin** : Bleu/Violet (🏛️ Municipal Admin)
- **Super Admin** : Violet (🛡️ Super Admin)

### StatCards (couleurs)
- Bleu : Signalements totaux
- Orange : En attente
- Vert : Confirmés
- Rouge : Rejetés
- Violet : Utilisateurs
- Indigo : Municipal Admins
- Teal : Demandes directeurs

### Animations
- `fadeInUp` : Apparition vers le haut
- `fadeInLeft` : Apparition depuis la gauche
- `fadeInRight` : Apparition depuis la droite
- Delays : delay-200, delay-300, delay-400, etc.

---

## 🔒 Sécurité

### Isolation des sessions
- Clés localStorage distinctes :
  - SuperAdmin : `admin_token`, `admin_user`, `admin_role`
  - Citizen : `citizen_token`, `citizen_user`, `citizen_role`

### Protection des routes
- Vérification du rôle à la connexion
- Token requis dans chaque requête
- Redirection si non authentifié
- Modal de confirmation pour actions sensibles

### Bonnes pratiques
- Debounce sur la recherche (300ms)
- Gestion des erreurs avec try/catch
- Toast notifications pour feedback
- États de loading sur toutes les opérations

---

## 📱 Responsive Design

### Desktop (≥1024px)
- Sidebar fixe visible (64px de marge gauche)
- Header complet avec recherche
- Tableaux avec toutes les colonnes
- Grilles 3-4 colonnes

### Tablette (768px-1024px)
- Sidebar cachée (bouton menu)
- Header avec menu hamburger
- Tableaux scrollables horizontalement
- Grilles 2 colonnes

### Mobile (<768px)
- Sidebar en overlay
- Recherche cachée
- Boutons d'action compacts
- Grilles 1 colonne

---

## 🚀 Flux de travail typique

### Connexion SuperAdmin
```
1. Accède à /superadmin
2. Saisit email + mot de passe
3. Backend vérifie rôle === "super_admin"
4. Si OK → Stockage dans admin_token, admin_user, admin_role
5. Redirection vers /superadmin/dashboard
```

### Gestion d'un signalement
```
1. Dashboard → Clique sur "Gérer les Signalements"
2. Voit la liste filtrée (En attente par défaut)
3. Clique sur "Valider" ou "Rejeter"
4. Toast de confirmation
5. Rafraîchissement automatique
```

### Approbation d'une agence
```
1. Dashboard → Clique sur "Demandes Directeurs"
2. Voit les demandes en attente
3. Clique sur "Approuver" ou "Rejeter"
4. Mise à jour immédiate de l'UI
5. Rechargement des données après 500ms
```

### Création d'utilisateur
```
1. Utilisateurs → Clique sur "Créer un utilisateur"
2. Remplit le formulaire modal
3. Sélectionne le rôle et la ville
4. Clique sur "Créer l'utilisateur"
5. Rafraîchissement de la liste
```

---

## 📝 Notes importantes

1. **Séparation totale** entre SuperAdmin et Citizen
2. **Même backend** mais endpoints différents (`/admin/*`)
3. **API** sur `http://localhost:3001`
4. **Graphiques** avec données mockées (prêt pour vraie API)
5. **Recherche globale** avec debounce
6. **Confirmations** pour actions destructrices
7. **Rôle strict** : Seul `super_admin` peut accéder

---

## 🔗 Intégrations

### Composants UI utilisés
- shadcn/ui (Card, Button, Badge, Dialog, etc.)
- Lucide React (icônes)
- Recharts (graphiques)
- Sonner (toasts)
- Framer Motion (animations)

### Patterns récurrents
- Sidebar + Header fixe
- Contenu scrollable
- Tableaux avec lignes alternées
- Badges colorés pour statuts
- Dropdown menus pour filtres
- Modal/Dialog pour formulaires
- AlertDialog pour confirmations

---

**Document généré le** : 14 avril 2026  
**Version** : 1.0  
**Auteur** : Analyse automatique du codebase SuperAdmin
