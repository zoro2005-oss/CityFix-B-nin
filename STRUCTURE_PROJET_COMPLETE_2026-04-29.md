# Structure Complete Du Projet

Ce document decrit la structure actuelle du projet `urban-benin229-main`.

Note:
- `node_modules`, `dist` et les fichiers caches ne sont pas detailles ligne par ligne.
- L'objectif est de fournir une vue claire de l'architecture et des fichiers importants.

## Vue d'ensemble

Le projet est compose de deux blocs principaux:

- `src/` : application frontend React + TypeScript + Vite
- `server/` : backend Node.js/Express + MySQL

Il contient aussi:

- des scripts SQL de migration
- de nombreuses documentations `.md`
- des fichiers de configuration frontend/backend

## Arborescence Principale

```text
urban-benin229-main/
├── src/
├── server/
├── node_modules/
├── dist/
├── .git/
├── .vscode/
├── package.json
├── package-lock.json
├── bun.lockb
├── vite.config.ts
├── vitest.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── eslint.config.js
├── components.json
├── index.html
├── README.md
└── nombreux fichiers .md et scripts .sql
```

## Frontend `src/`

```text
src/
├── App.tsx
├── App.css
├── main.tsx
├── index.css
├── vite-env.d.ts
├── components/
├── contexts/
├── data/
├── hooks/
├── integrations/
├── lib/
├── pages/
├── test/
├── types/
└── utils/
```

### 1. `src/components/`

Contient les composants reutilisables de l'application.

```text
src/components/
├── animations/
│   ├── ScrollReveal.tsx
│   ├── RotatingText.tsx
│   └── RotatingText.css
├── comments/
│   ├── CommentForm.tsx
│   ├── CommentItem.tsx
│   └── CommentsList.tsx
├── dashboard/
│   ├── DashboardSidebar.tsx
│   ├── MobileMenuSheet.tsx
│   ├── MunicipalMobileMenuSheet.tsx
│   ├── PublicMobileMenuSheet.tsx
│   └── SignalementCard.tsx
├── guards/
│   └── SuperAdminProtectedRoute.tsx
├── layout/
│   ├── BottomNav.tsx
│   ├── Footer.tsx
│   ├── Header.tsx
│   ├── Layout.tsx
│   ├── MunicipalBottomNav.tsx
│   ├── PublicBottomNav.tsx
│   └── SuperAdminSidebar.tsx
├── map/
│   ├── LocationPickerMap.tsx
│   └── MapView.tsx
├── reports/
│   ├── ReportCard.tsx
│   ├── ReportForm.tsx
│   ├── StatsCards.tsx
│   └── StatusBadge.tsx
├── superadmin/
│   ├── StatCard.tsx
│   └── SuperAdminHeader.tsx
├── ui/
│   ├── accordion.tsx
│   ├── alert-dialog.tsx
│   ├── alert.tsx
│   ├── aspect-ratio.tsx
│   ├── avatar.tsx
│   ├── badge.tsx
│   ├── breadcrumb.tsx
│   ├── button.tsx
│   ├── calendar.tsx
│   ├── card.tsx
│   ├── carousel.tsx
│   ├── chart.tsx
│   ├── checkbox.tsx
│   ├── collapsible.tsx
│   ├── command.tsx
│   ├── context-menu.tsx
│   ├── dialog.tsx
│   ├── drawer.tsx
│   ├── dropdown-menu.tsx
│   ├── form.tsx
│   ├── hover-card.tsx
│   ├── input-otp.tsx
│   ├── input.tsx
│   ├── label.tsx
│   ├── menubar.tsx
│   ├── navigation-menu.tsx
│   ├── pagination.tsx
│   ├── popover.tsx
│   ├── progress.tsx
│   ├── radio-group.tsx
│   ├── resizable.tsx
│   ├── scroll-area.tsx
│   ├── select.tsx
│   ├── separator.tsx
│   ├── sheet.tsx
│   ├── sidebar.tsx
│   ├── skeleton.tsx
│   ├── slider.tsx
│   ├── sonner.tsx
│   ├── switch.tsx
│   ├── table.tsx
│   ├── tabs.tsx
│   ├── textarea.tsx
│   ├── toast.tsx
│   ├── toaster.tsx
│   ├── toggle-group.tsx
│   ├── toggle.tsx
│   ├── tooltip.tsx
│   └── use-toast.ts
├── NavLink.tsx
├── ProtectedRoute.tsx
├── SessionConflictDetector.tsx
└── SuperAdminRoute.tsx
```

### 2. `src/pages/`

Contient les pages principales de l'application.

```text
src/pages/
├── Carte.tsx
├── Connexion.tsx
├── Dashboard.tsx
├── Index.tsx
├── NotFound.tsx
├── ReportDetail.tsx
├── Signalements.tsx
├── Signaler.tsx
├── dashboard/
│   ├── AideSupport.tsx
│   ├── MesSignalements.tsx
│   ├── MonProfil.tsx
│   ├── MonSignalementDetail.tsx
│   ├── Parametres.tsx
│   ├── SignalementsZone.tsx
│   └── municipal/
│       ├── Dashboard.tsx
│       ├── SignalementDetail.tsx
│       └── Signalements.tsx
└── superadmin/
    ├── Citoyens.tsx
    ├── Dashboard.tsx
    ├── DatabaseView.tsx
    ├── DirecteurDetail.tsx
    ├── Directeurs.tsx
    ├── Login.tsx
    ├── MunicipalAdmins.tsx
    ├── Parametres.tsx
    ├── SignalementDetail.tsx
    ├── Signalements.tsx
    ├── Statistiques.tsx
    └── Utilisateurs.tsx
```

#### Role des pages

- `Carte.tsx` : vue carte/liste des signalements publics
- `Signaler.tsx` : page de creation/modification d'un signalement
- `ReportDetail.tsx` : detail public d'un signalement
- `dashboard/` : espace citoyen + municipal
- `superadmin/` : espace super administrateur

### 3. `src/hooks/`

Hooks metier et hooks d'authentification.

```text
src/hooks/
├── use-mobile.tsx
├── use-toast.ts
├── useAuth.tsx
├── useCitizenAuth.tsx
├── useComments.ts
├── useMunicipalReports.ts
├── useReports.ts
├── useReportsBackend.ts
├── useSuperAdminAuth.tsx
└── useVote.ts
```

#### Hooks importants

- `useReportsBackend.ts` : recuperation des signalements depuis le backend
- `useMunicipalReports.ts` : logique du dashboard municipal
- `useCitizenAuth.tsx` : auth cote citoyen
- `useSuperAdminAuth.tsx` : auth cote super admin
- `useComments.ts` et `useVote.ts` : interactions sur les signalements

### 4. `src/integrations/`

Couche d'acces aux services externes.

```text
src/integrations/
├── api/
│   └── client.ts
└── supabase/
    ├── client.ts
    └── types.ts
```

#### Fichiers cles

- `src/integrations/api/client.ts` : client principal pour les appels backend Express
- `src/integrations/supabase/*` : traces ou integration secondaire autour de Supabase

### 5. `src/data/`

Donnees statiques ou mockees.

```text
src/data/
├── beninCities.ts
├── beninLocations.ts
└── mockReports.ts
```

### 6. `src/types/`

```text
src/types/
└── report.ts
```

Ce fichier centralise les types des signalements:

- categories
- statuts
- labels
- structure des objets report

### 7. `src/utils/` et `src/lib/`

```text
src/utils/
├── api.ts
└── sessionManager.ts

src/lib/
├── storageKeys.ts
└── utils.ts
```

### 8. `src/contexts/`

```text
src/contexts/
└── MobileMenuContext.tsx
```

### 9. `src/test/`

```text
src/test/
├── example.test.ts
└── setup.ts
```

## Backend `server/`

```text
server/
├── server.js
├── package.json
├── package-lock.json
├── README.md
├── TLDR.md
├── DASHBOARD_COMPLETE.md
├── API_EXTENSION.md
├── ARCHITECTURE_DIAGRAM.md
├── INTEGRATION_GUIDE.md
├── MODIFICATIONS_SUMMARY.md
├── VERIFY_INSTALLATION.sh
├── INSERT_SUPERADMIN_ROLES.sql
├── config/
│   └── database.ts
├── lib/
│   └── storage/
│       ├── fileStorage.js
│       └── index.js
├── middleware/
│   ├── auth.js
│   └── authorizeRole.ts
├── routes/
│   └── dashboard.js
├── uploads/
└── server/
    ├── package.json
    └── package-lock.json
```

### Role du backend

- `server.js` : point d'entree principal de l'API Express
- `routes/dashboard.js` : routes du dashboard municipal
- `middleware/auth.js` : authentification JWT
- `middleware/authorizeRole.ts` : controle d'acces par role
- `lib/storage/fileStorage.js` : gestion du stockage de fichiers
- `uploads/` : medias telecharges

## Fichiers de configuration racine

```text
package.json
vite.config.ts
vitest.config.ts
tailwind.config.ts
postcss.config.js
eslint.config.js
tsconfig.json
tsconfig.app.json
tsconfig.node.json
components.json
index.html
```

### Usage general

- `package.json` : scripts frontend
- `vite.config.ts` : bundling Vite
- `vitest.config.ts` : tests
- `tailwind.config.ts` + `postcss.config.js` : styles
- `tsconfig*.json` : configuration TypeScript
- `components.json` : configuration UI/components

## Scripts SQL et migrations

Le projet contient plusieurs fichiers SQL a la racine pour faire evoluer la base:

```text
add_audio_column.sql
add_rejection_count_column.sql
add_rejection_reason_column.sql
add_rejection_reason_to_director_requests.sql
add_super_admin_role.sql
setup_superadmin.sql
FIX_SUPERADMIN_ROLE.sql
MIGRATION_VOTES_SQL.sql
cityfix_benin .sql
```

Ils servent notamment a:

- ajouter l'audio sur les signalements
- gerer les rejets
- ajouter les roles admin/super admin
- preparer les votes
- configurer certaines donnees de base

## Documentation existante

Le depot contient beaucoup de documents `.md`. Les plus importants tombent dans ces categories:

- guides de setup
- guides superadmin
- comptes-rendus de corrections
- inventaires de modifications
- documentation signalements / votes / rejet / auth

Exemples visibles a la racine:

- `README.md`
- `PROJECT_README.md`
- `GUIDE_UTILISATION.md`
- `DOCUMENTATION_CITOYEN_COMPLETE.md`
- `DOCUMENTATION_SUPERADMIN_COMPLETE.md`
- `STRUCTURE_DETAILLEE_PROJET.md`
- `STRUCTURE_DETAILLEE_PROJET_ACTUALISEE.md`
- `SUPERADMIN_GUIDE.md`
- `REJECTION_SYSTEM_COMPLETE.md`

## Lecture architecturale rapide

### Frontend

Le frontend suit une organisation assez classique:

- `pages/` pour les ecrans
- `components/` pour les briques reutilisables
- `hooks/` pour la logique metier
- `integrations/api/client.ts` pour la communication backend
- `types/report.ts` pour le domaine signalement

### Backend

Le backend est plus centralise:

- une grosse entree `server.js`
- des routes dediees dans `server/routes/`
- quelques middlewares et helpers de stockage

## Flux fonctionnels principaux

### 1. Signalement citoyen

- page: `src/pages/Signaler.tsx`
- formulaire: `src/components/reports/ReportForm.tsx`
- hook/data: `src/hooks/useReportsBackend.ts`
- API: `src/integrations/api/client.ts`
- backend: `server/server.js`

### 2. Carte des signalements

- page: `src/pages/Carte.tsx`
- carte: `src/components/map/MapView.tsx`
- source des donnees: `useReportsBackend`

### 3. Dashboard municipal

- pages: `src/pages/dashboard/municipal/*`
- cartes/boutons: `src/components/dashboard/SignalementCard.tsx`
- hook: `src/hooks/useMunicipalReports.ts`
- route backend: `server/routes/dashboard.js`

### 4. Super Admin

- pages: `src/pages/superadmin/*`
- layout/sidebar: `src/components/layout/SuperAdminSidebar.tsx`
- composants d'interface: `src/components/superadmin/*`

## Fichiers les plus strategiques

Si quelqu'un doit comprendre le projet rapidement, il faut lire en priorite:

### Frontend

- `src/App.tsx`
- `src/main.tsx`
- `src/types/report.ts`
- `src/integrations/api/client.ts`
- `src/hooks/useReportsBackend.ts`
- `src/hooks/useMunicipalReports.ts`
- `src/components/reports/ReportForm.tsx`
- `src/components/map/MapView.tsx`

### Backend

- `server/server.js`
- `server/routes/dashboard.js`
- `server/middleware/auth.js`
- `server/lib/storage/fileStorage.js`

## Resume court

Le projet est une application de signalement urbain avec:

- un espace public
- un espace citoyen
- un dashboard municipal
- un espace superadmin
- un backend Express/MySQL
- une gestion de photos, audio, votes, commentaires et statuts

Si tu veux, je peux aussi te generer une version 2 de ce document avec:

- une arborescence encore plus exhaustive
- les descriptions fichier par fichier
- ou une version orientee "frontend", "backend" ou "base de donnees".
