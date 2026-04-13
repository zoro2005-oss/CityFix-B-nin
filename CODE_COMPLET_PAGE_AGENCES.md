# 📄 Code Complet - Page Agences de Service

## 📅 Date : 13 Avril 2026

---

## 📑 Sommaire

1. [Directeurs.tsx - Page principale](#1-directeurstsx---page-principale)
2. [DirecteurDetail.tsx - Page de détail](#2-directeurdetailtsx---page-de-détail)

---

## 1. Directeurs.tsx - Page principale

**Chemin :** `src/pages/superadmin/Directeurs.tsx`

**Description :** Page listant toutes les demandes d'agences de service avec filtrage et actions (approuver/rejeter)

### Code complet :

```typescript
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { UserCheck, UserX, Eye, RefreshCw, ChevronDown, FileText } from "lucide-react";
import { toast } from "sonner";

interface AgencyRequest {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  category: string;
  commune: string;
  status: string;
  created_at: string;
  avatar_url?: string;
}

type FilterType = "pending" | "validated" | "rejected";

export default function Directeurs() {
  const { token } = useSuperAdminAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [requests, setRequests] = useState<AgencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("pending");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const filterOptions = [
    { key: "pending", label: "En attente" },
    { key: "validated", label: "Validés" },
    { key: "rejected", label: "Rejetés" },
  ];

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/admin/director-requests`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Erreur de connexion au serveur");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [token]);

  const filteredRequests = useMemo(() => {
    switch (filter) {
      case "pending":
        return requests.filter(r => r.status === "pending");
      case "validated":
        return requests.filter(r => r.status === "approved");
      case "rejected":
        return requests.filter(r => r.status === "rejected");
      default:
        return requests.filter(r => r.status === "pending");
    }
  }, [requests, filter]);

  const handleApprove = async (id: string) => {
    try {
      await fetch(`${API_URL}/admin/director-requests/${id}/approve`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      // Mise à jour immédiate pour l'UX
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: "approved" } : r));
      toast.success("Agence approuvée !");
      // Recharger depuis la base de données pour synchroniser
      setTimeout(() => fetchRequests(), 500);
    } catch {
      toast.error("Erreur lors de l'approbation");
      fetchRequests();
    }
  };

  const handleReject = async (id: string) => {
    try {
      await fetch(`${API_URL}/admin/director-requests/${id}/reject`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      // Mise à jour immédiate pour l'UX
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: "rejected" } : r));
      toast.success("Agence rejetée");
      // Recharger depuis la base de données pour synchroniser
      setTimeout(() => fetchRequests(), 500);
    } catch {
      toast.error("Erreur lors du rejet");
      fetchRequests();
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
            En attente
          </span>
        );
      case "approved":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
            Approuvée
          </span>
        );
      case "rejected":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            Rejetée
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };


  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <SuperAdminHeader
          title="Agences de Service"
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">

            {/* Header avec titre et filtre */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Agences de Service</h2>
                <p className="text-muted-foreground text-sm mt-1">
                  {filteredRequests.length} résultat(s) — {filterOptions.find(f => f.key === filter)?.label}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Bouton refresh */}
                <button
                  onClick={fetchRequests}
                  className="flex items-center gap-2 px-4 py-2 bg-background border border-primary/20 rounded-lg hover:bg-primary/10 transition-colors text-sm font-medium text-primary"
                >
                  <RefreshCw className="w-4 h-4" />
                  Actualiser
                </button>

                {/* Dropdown filtre */}
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium shadow-sm"
                  >
                    {filterOptions.find(f => f.key === filter)?.label}
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-card rounded-xl shadow-lg border border-primary/20 z-50 overflow-hidden">
                      {filterOptions.map((option) => (
                        <button
                          key={option.key}
                          onClick={() => {
                            setFilter(option.key as "pending" | "validated" | "rejected");
                            setDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                            filter === option.key
                              ? "bg-primary/10 text-primary font-semibold"
                              : "text-foreground hover:bg-primary/5"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tableau */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <RefreshCw className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground font-medium">Chargement...</span>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-card rounded-xl shadow-sm border border-primary/20">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground font-medium">Aucune agence trouvée</p>
                <p className="text-muted-foreground text-sm mt-1">Essayez un autre filtre</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl shadow-md border border-primary/20">
                <table className="w-full min-w-[900px] bg-card">
                  <thead>
                    <tr className="bg-primary text-primary-foreground text-xs uppercase tracking-wider">
                      <th className="px-4 py-4 text-left font-semibold">Photo</th>
                      <th className="px-4 py-4 text-left font-semibold">Nom complet</th>
                      <th className="px-4 py-4 text-left font-semibold">Email</th>
                      <th className="px-4 py-4 text-left font-semibold">Téléphone</th>
                      <th className="px-4 py-4 text-left font-semibold">Catégorie</th>
                      <th className="px-4 py-4 text-left font-semibold">Commune</th>
                      <th className="px-4 py-4 text-left font-semibold">Date</th>
                      <th className="px-4 py-4 text-left font-semibold">Statut</th>
                      <th className="px-4 py-4 text-left font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map((req, index) => (
                      <tr
                        key={req.id}
                        className={`border-b border-primary/10 hover:bg-primary/5 transition-colors ${
                          index % 2 === 0 ? "bg-card" : "bg-muted/30"
                        }`}
                      >
                        {/* Photo */}
                        <td className="px-4 py-3">
                          {req.avatar_url ? (
                            <img
                              src={req.avatar_url}
                              alt={req.full_name}
                              className="w-11 h-11 rounded-full object-cover border-2 border-primary/20"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-full bg-secondary/20 flex items-center justify-center border-2 border-secondary/30">
                              <span className="text-secondary-foreground font-bold text-sm">
                                {getInitials(req.full_name)}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Nom */}
                        <td className="px-4 py-3">
                          <span className="font-semibold text-foreground text-sm">
                            {req.full_name}
                          </span>
                        </td>

                        {/* Email */}
                        <td className="px-4 py-3">
                          <span className="text-muted-foreground text-sm">{req.email}</span>
                        </td>

                        {/* Téléphone */}
                        <td className="px-4 py-3">
                          <span className="text-muted-foreground text-sm">
                            {req.phone || "—"}
                          </span>
                        </td>

                        {/* Catégorie */}
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded-md text-xs font-medium">
                            {req.category}
                          </span>
                        </td>

                        {/* Commune */}
                        <td className="px-4 py-3">
                          <span className="text-muted-foreground text-sm">{req.commune}</span>
                        </td>

                        {/* Date */}
                        <td className="px-4 py-3">
                          <span className="text-muted-foreground text-sm">{formatDate(req.created_at)}</span>
                        </td>

                        {/* Statut */}
                        <td className="px-4 py-3">
                          {getStatusBadge(req.status)}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3">
                          <div className="flex gap-2 justify-end">
                            {req.status === "pending" && (
                              <>
                                <button
                                  onClick={() => handleApprove(req.id)}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-medium rounded-lg transition-colors"
                                  title="Approuver"
                                >
                                  <UserCheck className="w-3.5 h-3.5" />
                                  Approuver
                                </button>
                                <button
                                  onClick={() => handleReject(req.id)}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded-lg transition-colors"
                                  title="Rejeter"
                                >
                                  <UserX className="w-3.5 h-3.5" />
                                  Rejeter
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => navigate(`/superadmin/agences/${req.id}`)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-medium rounded-lg transition-colors"
                              title="Voir profil"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Voir
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
```

---

## 2. DirecteurDetail.tsx - Page de détail

**Chemin :** `src/pages/superadmin/DirecteurDetail.tsx`

**Description :** Page affichant les détails complets d'une demande d'agence avec options d'approbation/rejet

### Code complet :

```typescript
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { 
  ArrowLeft,
  Menu,
  User,
  Mail,
  Calendar,
  CheckCircle2,
  XCircle,
  MapPin
} from "lucide-react";
import { toast } from "sonner";

interface DirectorDetail {
  id: string;
  user_id: string;
  category: string;
  department: string;
  commune: string;
  status: string;
  created_at: string;
  full_name?: string;
  email?: string;
  phone?: string;
}

export default function SuperAdminDirecteurDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token } = useSuperAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [director, setDirector] = useState<DirectorDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate("/superadmin");
      return;
    }

    loadDirector(token);
  }, [token, navigate, id]);

  const loadDirector = async (token: string) => {
    try {
      const response = await fetch(`http://localhost:3001/admin/director-requests/${id}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDirector(data);
      } else {
        toast.error("Impossible de charger les détails");
        navigate("/superadmin/directeurs");
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!token) return;
    
    try {
      const response = await fetch(`http://localhost:3001/admin/director-requests/${id}/approve`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast.success("✅ Demande approuvée !");
        loadDirector(token);
      } else {
        toast.error("Échec de l'approbation");
      }
    } catch (error) {
      toast.error("Erreur lors de l'approbation");
    }
  };

  const handleReject = async () => {
    if (!token) return;
    
    try {
      const response = await fetch(`http://localhost:3001/admin/director-requests/${id}/reject`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast.success("❌ Demande rejetée");
        loadDirector(token);
      } else {
        toast.error("Échec du rejet");
      }
    } catch (error) {
      toast.error("Erreur lors du rejet");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    toast.success("Déconnexion réussie");
    navigate("/superadmin");
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      road: "🛣️ Routes",
      lighting: "💡 Éclairage",
      flood: "🌊 Inondations",
      waste: "🗑️ Déchets",
      traffic: "🚦 Signalisation",
      water: "💧 Eau",
      electricity: "⚡ Électricité",
      infrastructure: "🏗️ Infrastructure",
    };
    return labels[category] || category;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des détails...</p>
        </div>
      </div>
    );
  }

  if (!director) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Demande non trouvée
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      {/* Main Content */}
      <div className="flex-1 ml-0 lg:ml-64 transition-all duration-300">
        {/* Header */}
        <header className="bg-white shadow-md border-b border-blue-100 sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => setSidebarOpen(true)}
                  variant="ghost"
                  size="sm"
                  className="lg:hidden"
                >
                  <Menu className="h-5 w-5" />
                </Button>
                <Button
                  onClick={() => navigate("/superadmin/directeurs")}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </Button>
                <div className="flex items-center gap-2">
                  <User className="h-6 w-6 text-blue-600" />
                  <h1 className="text-2xl font-bold">Détail Directeur</h1>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Contenu principal */}
        <main className="container mx-auto px-4 py-8">
          <div className="grid gap-6 md:grid-cols-3">
            {/* Informations principales */}
            <Card className="md:col-span-2 shadow-lg">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl mb-2">{director.full_name || "Demandeur"}</CardTitle>
                    <div className="flex items-center gap-2 flex-wrap mt-2">
                      <Badge variant="outline">{getCategoryLabel(director.category)}</Badge>
                      <Badge variant="secondary">{director.department}</Badge>
                      <Badge variant="secondary">{director.commune}</Badge>
                    </div>
                  </div>
                  <Badge 
                    variant={director.status === "approved" ? "default" : director.status === "rejected" ? "destructive" : "secondary"}
                    className="text-sm"
                  >
                    {director.status === "pending" && "📋 En attente"}
                    {director.status === "approved" && "✅ Approuvé"}
                    {director.status === "rejected" && "❌ Rejeté"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Nom complet</p>
                      <p className="text-sm text-muted-foreground">{director.full_name || "Non renseigné"}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">{director.email || "Non renseigné"}</p>
                    </div>
                  </div>

                  {director.phone && (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="font-medium">Téléphone</p>
                        <p className="text-sm text-muted-foreground">{director.phone}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-2">
                    <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Date de demande</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(director.created_at).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Détails de la demande</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Catégorie :</span>
                      <span className="font-medium">{getCategoryLabel(director.category)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Département :</span>
                      <span className="font-medium">{director.department}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Commune :</span>
                      <span className="font-medium">{director.commune}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Statut :</span>
                      <Badge 
                        variant={director.status === "approved" ? "default" : director.status === "rejected" ? "destructive" : "secondary"}
                      >
                        {director.status === "pending" && "En attente"}
                        {director.status === "approved" && "Approuvé"}
                        {director.status === "rejected" && "Rejeté"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {director.status === "pending" && (
                  <>
                    <Button
                      onClick={handleApprove}
                      className="w-full bg-green-600 hover:bg-green-700 gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approuver la demande
                    </Button>
                    <Button
                      onClick={handleReject}
                      variant="destructive"
                      className="w-full gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Rejeter la demande
                    </Button>
                  </>
                )}

                {director.status === "approved" && (
                  <div className="text-center py-4">
                    <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-2" />
                    <p className="font-semibold text-green-600">Demande approuvée</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Cet utilisateur est maintenant directeur
                    </p>
                  </div>
                )}

                {director.status === "rejected" && (
                  <div className="text-center py-4">
                    <XCircle className="h-12 w-12 text-red-600 mx-auto mb-2" />
                    <p className="font-semibold text-red-600">Demande rejetée</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Cette demande a été refusée
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
```

---

## 📊 Résumé des fichiers

| Fichier | Lignes | Fonctionnalités |
|---------|--------|-----------------|
| **Directeurs.tsx** | 364 | - Liste des demandes d'agences<br>- Filtrage (En attente/Validés/Rejetés)<br>- Actions rapides (Approuver/Rejeter)<br>- Mise à jour instantanée du state<br>- Navigation vers le détail |
| **DirecteurDetail.tsx** | 354 | - Affichage des détails complets<br>- Informations du demandeur<br>- Catégorie et localisation<br>- Actions d'approbation/rejet<br>- Statuts visuels avec badges |

---

## 🔧 Fonctionnalités principales

### 1. **Filtrage dynamique**
- En attente (pending)
- Validés (approved)
- Rejetés (rejected)

### 2. **Actions disponibles**
- ✅ **Approuver** : Change le statut à "approved"
- ❌ **Rejeter** : Change le statut à "rejected"
- 👁️ **Voir** : Navigation vers la page de détail

### 3. **Mise à jour optimiste**
Le state est mis à jour immédiatement avant la réponse API pour une meilleure UX :
```typescript
setRequests(prev => prev.map(r => 
  r.id === id ? { ...r, status: "approved" } : r
));
```

### 4. **Routes API utilisées**
- `GET /admin/director-requests` - Liste toutes les demandes
- `GET /admin/director-requests/:id` - Détails d'une demande
- `POST /admin/director-requests/:id/approve` - Approuver
- `POST /admin/director-requests/:id/reject` - Rejeter

---

## 🎨 Design

- **Framework CSS :** TailwindCSS
- **Composants UI :** shadcn/ui (Card, Button, Badge)
- **Icônes :** Lucide React
- **Notifications :** Sonner (toast)
- **Authentification :** useSuperAdminAuth hook

---

**Dernière mise à jour :** 13 Avril 2026
