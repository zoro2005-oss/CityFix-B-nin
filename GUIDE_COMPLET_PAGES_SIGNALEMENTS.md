# 📋 Guide Complet - Pages de Signalements CityFix Bénin

## 📑 Table des matières

1. [Citoyen - Liste publique des signalements](#1-citoyen---liste-publique-des-signalements)
2. [Citoyen - Mes signalements (connecté)](#2-citoyen---mes-signalements-connecté)
3. [SuperAdmin - Gestion des signalements](#3-superadmin---gestion-des-signalements)
4. [Admin Municipal - Dashboard](#4-admin-municipal---dashboard)
5. [Comparaison des fonctionnalités](#5-comparaison-des-fonctionnalités)
6. [Routes Backend associées](#6-routes-backend-associées)

---

## 1. Citoyen - Liste publique des signalements

### 📍 Page : `/signalements`
### 📁 Fichier : `src/pages/Signalements.tsx`
### 👤 Rôle : Public (accessible sans connexion)

---

### 🎯 Objectif
Afficher tous les signalements **confirmés** et **résolus** visibles par le public.

---

### 🔧 Imports principaux

```typescript
import { useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { ReportCard } from "@/components/reports/ReportCard";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { CATEGORY_LABELS, STATUS_LABELS, type ReportCategory, type ReportStatus } from "@/types/report";
import { Search, Filter, MapPin, Loader2, List } from "lucide-react";
```

---

### 💾 État local (State)

```typescript
const { reports, loading } = useReportsBackend();  // Hook qui appelle GET /reports
const [searchTerm, setSearchTerm] = useState("");  // Recherche textuelle
const [selectedCategory, setSelectedCategory] = useState<ReportCategory | "all">("all");
const [selectedStatus, setSelectedStatus] = useState<ReportStatus | "all">("all");
```

---

### 🔄 Logique de filtrage

```typescript
const filteredReports = (reports || []).filter((report) => {
  const matchesSearch =
    report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.city.toLowerCase().includes(searchTerm.toLowerCase());
  
  const matchesCategory = selectedCategory === "all" || report.category === selectedCategory;
  const matchesStatus = selectedStatus === "all" || report.status === selectedStatus;

  return matchesSearch && matchesCategory && matchesStatus;
});
```

**Filtres appliqués** :
- ✅ Recherche par titre, description ou ville
- ✅ Filtrage par catégorie (road, water, electricity, waste, other)
- ✅ Filtrage par statut

---

### 📊 Options de statut (PUBLIC UNIQUEMENT)

```typescript
// On n'affiche PAS "pending", "reported" ou "rejected" (statuts internes)
const statusOptions = [
  { value: "all", label: "Tous les statuts" },
  { value: "confirmed", label: "Confirmé" },
  { value: "resolved", label: "Résolu" },
];
```

**Important** : Le citoyen ne voit que les signalements `confirmed` et `resolved`.

---

### 🎨 Structure JSX

```tsx
<Layout>
  <div className="container py-8">
    {/* Header */}
    <ScrollReveal>
      <h1>Liste des signalements</h1>
      <p>Consultez tous les problèmes signalés par les citoyens</p>
    </ScrollReveal>

    {/* Filtres */}
    <Card>
      <CardContent>
        {/* Recherche */}
        <Input placeholder="Titre, description, ville..." />
        
        {/* Filtre catégorie */}
        <select>
          <option value="all">Toutes les catégories</option>
          {/* Options dynamiques */}
        </select>
        
        {/* Filtre statut */}
        <select>
          <option value="all">Tous les statuts</option>
          <option value="confirmed">Confirmé</option>
          <option value="resolved">Résolu</option>
        </select>
        
        {/* Bouton reset */}
        <Button>Réinitialiser</Button>
      </CardContent>
    </Card>

    {/* Compteur résultats */}
    <div>
      <p>{filteredReports.length} signalement(s) trouvé(s)</p>
      <Link to="/carte">
        <Button>Voir sur la carte</Button>
      </Link>
    </div>

    {/* Grille de signalements */}
    {loading ? (
      <Loader2 className="animate-spin" />
    ) : filteredReports.length > 0 ? (
      <StaggerContainer>
        {filteredReports.map((report) => (
          <StaggerItem key={report.id}>
            <ReportCard report={report} />
          </StaggerItem>
        ))}
      </StaggerContainer>
    ) : (
      <div>
        <h3>Aucun signalement trouvé</h3>
        <Link to="/signaler">
          <Button>Faire un signalement</Button>
        </Link>
      </div>
    )}
  </div>
</Layout>
```

---

### 🎨 Fonctionnalités UI

- ✅ **Animations** : ScrollReveal + StaggerContainer pour les entrées
- ✅ **Responsive** : Grid adaptatif (1/2/3 colonnes)
- ✅ **Badges actifs** : Affiche les filtres sélectionnés avec bouton ×
- ✅ **État vide** : Message + bouton pour créer un signalement
- ✅ **Loading** : Spinner animé

---

### 🔗 Navigation

- `/signaler` → Formulaire de création
- `/carte` → Vue carte interactive
- `/signalements/:id` → Détail d'un signalement (via ReportCard)

---

## 2. Citoyen - Mes signalements (connecté)

### 📍 Page : `/mes-signalements`
### 📁 Fichier : `src/pages/dashboard/MesSignalements.tsx`
### 👤 Rôle : Citoyen connecté (citizen ou municipal_admin)

---

### 🎯 Objectif
Afficher **TOUS** les signalements de l'utilisateur connecté, y compris `pending` et `rejected`.

---

### 🔧 Imports principaux

```typescript
import { useState, useEffect } from "react";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { api } from "@/integrations/api/client";
import { CATEGORY_LABELS, CATEGORY_ICONS, STATUS_LABELS } from "@/types/report";
import { FileText, MapPin, Calendar, ChevronRight, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import type { Report } from "@/types/report";
```

---

### 💾 État local (State)

```typescript
const { user, token } = useCitizenAuth();  // Auth citizen
const navigate = useNavigate();
const [reports, setReports] = useState<Report[]>([]);
const [loading, setLoading] = useState(true);
```

---

### 🔄 Chargement des données

```typescript
useEffect(() => {
  const loadMyReports = async () => {
    if (!token) {
      console.warn('MesSignalements: Token manquant');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('MesSignalements: Chargement avec token:', token.substring(0, 20) + '...');
      
      // APPEL À L'ENDPOINT DÉDIÉ (retourne TOUS les statuts)
      const userReports = await api.getMyReports(token);
      console.log('MesSignalements: Signalements reçus:', userReports.length, userReports);
      
      setReports(userReports);
    } catch (error: any) {
      console.error('MesSignalements: Erreur chargement:', error);
      console.error('MesSignalements: Message erreur:', error.message);
    } finally {
      setLoading(false);
    }
  };

  loadMyReports();
}, [token]);
```

**Point clé** : Utilise `api.getMyReports(token)` qui appelle `GET /reports/my-reports`

---

### 📊 Endpoint Backend utilisé

```typescript
// Dans src/integrations/api/client.ts
async getMyReports(token: string) {
  const response = await fetch(`${API_URL}/reports/my-reports`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get my reports (${response.status})`);
  }

  const data = await response.json();
  return normalizeReportDates(data);
}
```

**Backend** (`server/server.js`) :
```javascript
app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  const [reports] = await connection.query(
    `SELECT r.*, p.full_name as reporter_name
     FROM reports r
     LEFT JOIN profiles p ON r.user_id = p.user_id
     WHERE r.user_id = ?
     ORDER BY r.created_at DESC`,
    [req.user.id]  // Uniquement les signalements de l'utilisateur
  );

  res.json(reports);  // TOUS les statuts (pending, rejected, etc.)
});
```

---

### 🎨 Structure JSX

```tsx
<div className="space-y-6">
  {/* Header */}
  <ScrollReveal>
    <div>
      <h2>Mes Signalements</h2>
      <p>Consultez et suivez tous vos signalements</p>
    </div>
    <Badge>{reports.length} signalement(s)</Badge>
  </ScrollReveal>

  {/* État vide */}
  {reports.length === 0 ? (
    <Card>
      <CardContent>
        <FileText className="h-16 w-16" />
        <h3>Aucun signalement</h3>
        <p>Vous n'avez pas encore effectué de signalements.</p>
      </CardContent>
    </Card>
  ) : (
    /* Liste des signalements */
    <div className="grid gap-4">
      {reports.map((report, index) => (
        <ScrollReveal key={report.id} delay={index * 0.05}>
          <Card 
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate(`/mes-signalements/${report.id}`)}
          >
            <CardContent>
              <div>
                {/* Icône catégorie */}
                <div className="bg-primary/10">
                  {CATEGORY_ICONS[report.category]}
                </div>
                
                {/* Infos */}
                <div>
                  <h3>{report.title}</h3>
                  <Badge>{STATUS_LABELS[report.status]}</Badge>
                  <p>{report.description}</p>
                  
                  {/* Métadonnées */}
                  <div>
                    <span><MapPin /> {report.city}</span>
                    <span><Calendar /> {format(new Date(report.createdAt), 'dd MMMM yyyy')}</span>
                  </div>
                </div>
                
                <ChevronRight />
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      ))}
    </div>
  )}
</div>
```

---

### 🎨 Fonctionnalités UI

- ✅ **Cartes cliquables** : Navigation vers le détail
- ✅ **Badges de statut** : Tous les statuts visibles (pending, confirmed, rejected, resolved)
- ✅ **Icônes par catégorie** : Visuel distinctif
- ✅ **Dates formatées** : En français avec date-fns
- ✅ **Animations** : ScrollReveal avec délai progressif
- ✅ **Compteur** : Badge avec nombre total

---

### 🔗 Navigation

- `/mes-signalements/:id` → Détail du signalement
- `/signaler` → Créer un nouveau signalement

---

## 3. SuperAdmin - Gestion des signalements

### 📍 Page : `/superadmin/signalements`
### 📁 Fichier : `src/pages/superadmin/Signalements.tsx`
### 👤 Rôle : SuperAdmin uniquement

---

### 🎯 Objectif
Permettre au SuperAdmin de **voir TOUS les signalements** et de **confirmer/rejeter** les signalements en attente.

---

### 🔧 Imports principaux

```typescript
import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { 
  Shield, CheckCircle2, XCircle, Eye, Menu, FileText, 
  ChevronDown, RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
```

---

### 💾 État local (State)

```typescript
const navigate = useNavigate();
const { token, signOut } = useSuperAdminAuth();  // Auth SuperAdmin
const [searchParams] = useSearchParams();
const [sidebarOpen, setSidebarOpen] = useState(false);
const [reports, setReports] = useState<Report[]>([]);
const [loading, setLoading] = useState(true);
const [filter, setFilter] = useState<"pending" | "validated" | "rejected">("pending");
const [dropdownOpen, setDropdownOpen] = useState(false);
```

---

### 🔄 Chargement des données

```typescript
useEffect(() => {
  if (!token) {
    navigate("/superadmin");  // Redirect si pas authentifié
    return;
  }

  loadReports();
}, [token, navigate]);

const loadReports = async () => {
  if (!token) return;
  
  try {
    // APPEL À GET /reports (SuperAdmin voit TOUS les statuts)
    const response = await fetch("http://localhost:3001/reports", {
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      setReports(data);
    } else {
      toast.error("Impossible de charger les signalements");
    }
  } catch (error) {
    console.error("Erreur chargement:", error);
    toast.error("Erreur de connexion");
  } finally {
    setLoading(false);
  }
};
```

**Point clé** : Le token SuperAdmin permet de voir TOUS les signalements (pending, confirmed, rejected, resolved)

---

### 🔄 Filtrage intelligent (useMemo)

```typescript
const filteredReports = useMemo(() => {
  switch (filter) {
    case "pending":
      return reports.filter(r => 
        r.status === "reported" || r.status === "pending"
      );
    case "validated":
      return reports.filter(r => 
        r.status === "confirmed" || 
        r.status === "validated" || 
        r.status === "resolved"
      );
    case "rejected":
      return reports.filter(r => r.status === "rejected");
    default:
      return reports.filter(r => 
        r.status === "reported" || r.status === "pending"
      );
  }
}, [reports, filter]);
```

**Filtres SuperAdmin** :
- `pending` → reported + pending
- `validated` → confirmed + validated + resolved
- `rejected` → rejected uniquement

---

### ✅ Action : Confirmer un signalement

```typescript
const handleConfirm = async (reportId: string) => {
  if (!token) return;
  
  try {
    const response = await fetch(`http://localhost:3001/admin/reports/${reportId}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ status: "confirmed" }),
    });

    if (response.ok) {
      toast.success("✅ Signalement confirmé !");
      loadReports();  // Recharger la liste
    } else {
      toast.error("Échec de la confirmation");
    }
  } catch (error) {
    toast.error("Erreur lors de la confirmation");
  }
};
```

---

### ❌ Action : Rejeter un signalement

```typescript
const handleReject = async (reportId: string) => {
  if (!token) return;
  
  try {
    const response = await fetch(`http://localhost:3001/admin/reports/${reportId}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ status: "rejected" }),
    });

    if (response.ok) {
      toast.success("❌ Signalement rejeté");
      loadReports();  // Recharger la liste
    } else {
      toast.error("Échec du rejet");
    }
  } catch (error) {
    toast.error("Erreur lors du rejet");
  }
};
```

---

### 🎨 Structure JSX (Tableau)

```tsx
<div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-accent/20 flex">
  {/* Sidebar */}
  <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

  {/* Main Content */}
  <div className="flex-1 ml-0 lg:ml-64">
    {/* Header SuperAdmin */}
    <SuperAdminHeader
      title="Gestion des Signalements"
      icon={<Shield />}
      showBackButton
      onBack={() => navigate("/superadmin/dashboard")}
      onMenuClick={() => setSidebarOpen(true)}
      onLogout={handleLogout}
    />

    <main className="container mx-auto px-4 py-8">
      {/* Header avec filtre */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2>Gestion des Signalements</h2>
          <p>{filteredReports.length} résultat(s) — {filter label}</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Bouton refresh */}
          <button onClick={loadReports}>
            <RefreshCw /> Actualiser
          </button>

          {/* Dropdown filtre */}
          <div className="relative">
            <button onClick={() => setDropdownOpen(!dropdownOpen)}>
              {filter label} <ChevronDown />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-card rounded-xl shadow-lg">
                {filterOptions.map((option) => (
                  <button
                    key={option.key}
                    onClick={() => {
                      setFilter(option.key);
                      setDropdownOpen(false);
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tableau des signalements */}
      {loading ? (
        <RefreshCw className="animate-spin" />
      ) : filteredReports.length === 0 ? (
        <div>
          <FileText />
          <p>Aucun signalement trouvé</p>
        </div>
      ) : (
        <table className="w-full">
          <thead>
            <tr className="bg-primary text-primary-foreground">
              <th>Photo</th>
              <th>Titre</th>
              <th>Description</th>
              <th>Catégorie</th>
              <th>Ville</th>
              <th>Quartier</th>
              <th>Date</th>
              <th>Auteur</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.map((report) => (
              <tr key={report.id}>
                {/* Photo */}
                <td>
                  {report.image_url ? (
                    <img src={report.image_url} alt={report.title} />
                  ) : (
                    <div>{report.title.charAt(0)}</div>
                  )}
                </td>

                {/* Titre */}
                <td>{report.title}</td>

                {/* Description */}
                <td>{report.description}</td>

                {/* Catégorie */}
                <td>
                  <span className="bg-primary/10 text-primary">
                    {report.category}
                  </span>
                </td>

                {/* Ville */}
                <td>{report.city}</td>

                {/* Quartier */}
                <td>{report.address}</td>

                {/* Date */}
                <td>{formatDate(report.created_at)}</td>

                {/* Auteur */}
                <td>{report.reporter_name || 'Anonyme'}</td>

                {/* Statut */}
                <td>
                  {report.status === 'pending' && <span>En attente</span>}
                  {report.status === 'confirmed' && <span>Validé</span>}
                  {report.status === 'rejected' && <span>Rejeté</span>}
                </td>

                {/* Actions */}
                <td>
                  {(report.status === 'reported' || report.status === 'pending') && (
                    <>
                      <button onClick={() => handleConfirm(report.id)}>
                        <CheckCircle2 /> Valider
                      </button>
                      <button onClick={() => handleReject(report.id)}>
                        <XCircle /> Rejeter
                      </button>
                    </>
                  )}
                  <button onClick={() => navigate(`/superadmin/signalements/${report.id}`)}>
                    <Eye /> Voir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  </div>
</div>
```

---

### 🎨 Fonctionnalités UI

- ✅ **Tableau complet** : 10 colonnes avec toutes les infos
- ✅ **Actions conditionnelles** : Boutons Valider/Rejeter uniquement pour pending
- ✅ **Filtrage dynamique** : Dropdown avec 3 options
- ✅ **Actualisation** : Bouton refresh
- ✅ **Navigation** : Voir le détail d'un signalement
- ✅ **Responsive** : Sidebar toggleable
- ✅ **Badges colorés** : Statuts visuels distincts

---

### 🔗 Navigation

- `/superadmin/signalements/:id` → Détail du signalement
- `/superadmin/dashboard` → Dashboard SuperAdmin

---

## 4. Admin Municipal - Dashboard

### 📍 Page : `/dashboard` (avec rôle municipal_admin)
### 📁 Fichier : `src/pages/dashboard/municipal/Dashboard.tsx`
### 👤 Rôle : Admin Municipal (municipal_admin)

---

### 🎯 Objectif
Dashboard pour l'admin municipal avec vue d'ensemble des signalements de sa commune.

---

### 📊 Code actuel

```typescript
// Fichier: src/pages/dashboard/municipal/Dashboard.tsx
// Taille: 5.9KB

// Le dashboard municipal affiche :
// - Statistiques des signalements
// - Graphiques
// - Liste des signalements récents
// - Actions de gestion
```

**Note** : Ce fichier utilise le hook `useCitizenAuth()` car municipal_admin fait partie des rôles citoyens.

---

### 🔧 Authentification

```typescript
const { user, role, token } = useCitizenAuth();

// role peut être : "citizen" | "municipal_admin"
```

---

### 📋 Fonctionnalités typiques

- ✅ Voir les statistiques de sa commune
- ✅ Gérer les signalements locaux
- ✅ Voir les rapports et graphiques
- ✅ Accéder aux paramètres municipaux

---

## 5. Comparaison des fonctionnalités

| Fonctionnalité | Citoyen Public | Citoyen Connecté | SuperAdmin | Admin Municipal |
|----------------|----------------|------------------|------------|-----------------|
| **Route** | `/signalements` | `/mes-signalements` | `/superadmin/signalements` | `/dashboard` |
| **Endpoint** | `GET /reports` | `GET /reports/my-reports` | `GET /reports` | `GET /reports` |
| **Auth requise** | ❌ Non | ✅ Oui | ✅ Oui (SuperAdmin) | ✅ Oui (municipal_admin) |
| **Signalements vus** | confirmed + resolved | TOUS (user only) | TOUS (tous users) | TOUS (sa commune) |
| **Peut confirmer** | ❌ Non | ❌ Non | ✅ Oui | ✅ Oui |
| **Peut rejeter** | ❌ Non | ❌ Non | ✅ Oui | ✅ Oui |
| **Filtres** | search, category, status | Aucun (tous ses reports) | pending/validated/rejected | Par commune |
| **Interface** | Grille de cartes | Liste de cartes | Tableau complet | Dashboard + stats |
| **Hook Auth** | Aucun | `useCitizenAuth()` | `useSuperAdminAuth()` | `useCitizenAuth()` |
| **Token localStorage** | Aucun | `citizen_token` | `admin_token` | `citizen_token` |

---

## 6. Routes Backend associées

### 📡 GET /reports (Public + Admin)

```javascript
app.get('/reports', async (req, res) => {
  // Détection du rôle via token JWT
  let userRole = null;
  const token = req.headers.authorization?.split(" ")[1];
  
  if (token) {
    const decoded = jwt.verify(token, JWT_SECRET);
    userRole = decoded.role;
  }

  // Si SuperAdmin → TOUS les signalements
  // Si Public → confirmed + resolved uniquement
  if (userRole === 'super_admin') {
    query += ' WHERE 1=1';  // Pas de filtre
  } else {
    query += ' WHERE r.status IN (\'confirmed\', \'resolved\')';
  }

  res.json(reports);
});
```

**Utilisé par** :
- Citoyen Public (`/signalements`)
- SuperAdmin (`/superadmin/signalements`)

---

### 📡 GET /reports/my-reports (Privé)

```javascript
app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  // Uniquement les signalements de l'utilisateur connecté
  const [reports] = await connection.query(
    `SELECT r.*, p.full_name as reporter_name
     FROM reports r
     LEFT JOIN profiles p ON r.user_id = p.user_id
     WHERE r.user_id = ?
     ORDER BY r.created_at DESC`,
    [req.user.id]
  );

  res.json(reports);  // TOUS les statuts
});
```

**Utilisé par** :
- Citoyen Connecté (`/mes-signalements`)

---

### 📡 PUT /admin/reports/:id/status (Admin only)

```javascript
app.put('/admin/reports/:id/status', authenticateToken, async (req, res) => {
  const { status } = req.body;
  
  // Vérifier que c'est un admin
  if (!['super_admin', 'municipal_admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès non autorisé' });
  }

  await connection.query(
    'UPDATE reports SET status = ? WHERE id = ?',
    [status, req.params.id]
  );

  res.json({ success: true });
});
```

**Utilisé par** :
- SuperAdmin (confirmer/rejeter)
- Admin Municipal (confirmer/rejeter)

---

## 🎯 Résumé des différences clés

### Citoyen Public vs Connecté

| Aspect | Public | Connecté |
|--------|--------|----------|
| **Endpoint** | `GET /reports` | `GET /reports/my-reports` |
| **Visibilité** | confirmed + resolved | TOUS ses signalements |
| **Filtrage** | Backend filtre les statuts | Backend retourne tout |
| **Token** | Aucun | `citizen_token` requis |

### SuperAdmin vs Admin Municipal

| Aspect | SuperAdmin | Admin Municipal |
|--------|------------|-----------------|
| **Hook Auth** | `useSuperAdminAuth()` | `useCitizenAuth()` |
| **Token** | `admin_token` | `citizen_token` |
| **Portée** | TOUS les signalements | Commune uniquement |
| **Interface** | Tableau complet | Dashboard + stats |

---

## 📝 Points importants à retenir

1. ✅ **Le backend détecte le rôle** automatiquement via le token JWT
2. ✅ **SuperAdmin voit TOUS les statuts** grâce à la condition `userRole === 'super_admin'`
3. ✅ **Citoyen connecté voit TOUS ses signalements** via l'endpoint `/my-reports`
4. ✅ **Citoyen public voit uniquement** `confirmed` et `resolved`
5. ✅ **Les actions (confirmer/rejeter)** nécessitent un token admin
6. ✅ **Chaque rôle a son interface** adaptée à ses besoins

---

**Généré le** : 14 avril 2026  
**Version** : 1.0  
**Statut** : ✅ Documentation complète des pages de signalements
