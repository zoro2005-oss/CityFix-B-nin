import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { StatsCards } from "@/components/reports/StatsCards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { CATEGORY_LABELS, CATEGORY_ICONS, ReportCategory, STATUS_LABELS } from "@/types/report";
import { useReports } from "@/hooks/useReports";
import { useAuth } from "@/hooks/useAuthBackend";
import { api } from "@/integrations/api/client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Loader2, Users, Clock, CheckCircle, XCircle, UserX, Building2, AlertCircle, FileText, User, Settings, HelpCircle, Home, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import MesSignalements from "./dashboard/MesSignalements";
import MonProfil from "./dashboard/MonProfil";
import Parametres from "./dashboard/Parametres";
import AideSupport from "./dashboard/AideSupport";
import DashboardMunicipalAdmin from "./dashboard/municipal/Dashboard";
import DashboardSuperAdmin from "./dashboard/superadmin/Dashboard";
import GestionDemandes from "./dashboard/superadmin/GestionDemandes";

interface DirectorRequest {
  id: string;
  user_id: string;
  category: string;
  department: string;
  commune: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  full_name: string;
  email: string;
}

interface AdminStats {
  totalReports?: number;
  pendingReports?: number;
  inProgressReports?: number;
  resolvedReports?: number;
  totalUsers?: number;
  pendingRequests?: number;
  city?: string;
}

type DashboardTab = 'overview' | 'reports' | 'profile' | 'settings' | 'help';
type MunicipalAdminTab = 'overview' | 'reports' | 'profile' | 'settings';
type SuperAdminTab = 'overview' | 'requests' | 'reports' | 'profile' | 'settings';

export default function Dashboard() {
  const { data: reports = [], isLoading } = useReports();
  const { user, directorRequest, token, loading: authLoading } = useAuth();
  const [directorRequests, setDirectorRequests] = useState<DirectorRequest[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [municipalActiveTab, setMunicipalActiveTab] = useState<MunicipalAdminTab>('overview');
  const [superAdminActiveTab, setSuperAdminActiveTab] = useState<SuperAdminTab>('overview');
  const navigate = useNavigate();

  const userRole = user?.role;

  // Fonctions de chargement (DOIVENT être avant useEffect)
  const loadDirectorRequests = async () => {
    if (!token) return;
    setLoadingRequests(true);
    try {
      const requests = await api.getDirectorRequests(token);
      setDirectorRequests(requests);
    } catch (error) {
      console.error('Error loading requests:', error);
    }
    setLoadingRequests(false);
  };

  const loadAdminStats = async () => {
    if (!token) return;
    try {
      const stats = await api.getAdminStats(token);
      setAdminStats(stats);
    } catch (error) {
      console.error('Error loading admin stats:', error);
    }
  };

  // Charger les demandes de dirigeants pour super_admin
  useEffect(() => {
    if (userRole === 'super_admin' && token) {
      loadDirectorRequests();
      loadAdminStats();
    } else if (userRole === 'municipal_admin' && token) {
      loadAdminStats();
    }
  }, [userRole, token]);

  // Afficher un loader tant que le profil n'est pas chargé
  if (authLoading || !userRole) {
    return (
      <Layout>
        <div className="container py-8">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </Layout>
    );
  }

  // Menu de navigation du dashboard
  const dashboardMenu = [
    { id: 'overview' as DashboardTab, label: 'Vue d\'ensemble', icon: Home },
    { id: 'reports' as DashboardTab, label: 'Mes Signalements', icon: FileText },
    { id: 'profile' as DashboardTab, label: 'Mon Profil', icon: User },
    { id: 'settings' as DashboardTab, label: 'Paramètres', icon: Settings },
    { id: 'help' as DashboardTab, label: 'Aide & Support', icon: HelpCircle },
  ] as const;

  const handleApproveRequest = async (requestId: string) => {
    if (!token) return;
    try {
      await api.approveDirectorRequest(token, requestId);
      toast.success("Demande approuvée");
      loadDirectorRequests();
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de l'approbation");
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    if (!token) return;
    try {
      await api.rejectDirectorRequest(token, requestId);
      toast.success("Demande rejetée");
      loadDirectorRequests();
    } catch (error: any) {
      toast.error(error.message || "Erreur lors du rejet");
    }
  };

  const handleUpdateStatus = async (reportId: string, status: string) => {
    if (!token) return;
    try {
      await api.updateReportStatus(token, reportId, status);
      toast.success("Statut mis à jour");
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de la mise à jour");
    }
  };

  // Si l'utilisateur est citoyen avec une demande en attente
  if (userRole === 'citizen' && directorRequest?.status === 'pending') {
    return (
      <Layout>
        <div className="container py-8">
          <ScrollReveal>
            <Card className="max-w-lg mx-auto">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100">
                  <Clock className="h-8 w-8 text-yellow-600" />
                </div>
                <CardTitle className="font-display text-2xl">Demande en attente</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <p className="text-muted-foreground">
                  Votre demande de compte dirigeant est en cours de traitement.
                </p>
                <div className="bg-muted rounded-lg p-4 text-left space-y-2">
                  <p><span className="font-medium">Catégorie :</span> {CATEGORY_LABELS[directorRequest.category as ReportCategory]}</p>
                  <p><span className="font-medium">Département :</span> {directorRequest.department}</p>
                  <p><span className="font-medium">Commune :</span> {directorRequest.commune}</p>
                  <p><span className="font-medium">Statut :</span> <span className="text-yellow-600">En attente</span></p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Un administrateur examinera votre demande et vous recevrez une notification.
                </p>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      </Layout>
    );
  }

  // Si l'utilisateur n'est pas admin, afficher le dashboard avec sidebar
  if (userRole === 'citizen') {
    const renderContent = () => {
      switch (activeTab) {
        case 'overview':
          return (
            <>
              <ScrollReveal className="mb-8">
                <h1 className="font-display text-3xl font-bold">Vue d'ensemble</h1>
                <p className="text-muted-foreground">Bienvenue sur votre espace personnel</p>
              </ScrollReveal>
              <ScrollReveal delay={0.1} className="mb-8">
                <StatsCards />
              </ScrollReveal>
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <DashboardCharts reports={reports} />
              )}
            </>
          );
        case 'reports':
          return <MesSignalements />;
        case 'profile':
          return <MonProfil />;
        case 'settings':
          return <Parametres />;
        case 'help':
          return <AideSupport />;
        default:
          return null;
      }
    };

    return (
      <Layout>
        <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
          {/* Sidebar gauche - FIXE */}
          <aside className="w-64 bg-card border-r hidden md:flex flex-col flex-shrink-0 overflow-y-auto">
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Navigation</h3>
                <nav className="space-y-1">
                  {dashboardMenu.map((item) => (
                    <Button
                      key={item.id}
                      variant={activeTab === item.id ? 'default' : 'ghost'}
                      className="w-full justify-start gap-2"
                      onClick={() => setActiveTab(item.id)}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  ))}
                </nav>
              </div>
              
              {/* Résumé rapide */}
              <div className="pt-4 border-t space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Signalements</span>
                  <Badge variant="secondary">{reports.length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Statut</span>
                  <Badge variant="outline">Citoyen</Badge>
                </div>
              </div>
            </div>
          </aside>

          {/* Contenu principal - SCROLLABLE */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="max-w-5xl mx-auto space-y-6">
              {/* Navigation mobile */}
              <div className="md:hidden mb-4">
                <select
                  value={activeTab}
                  onChange={(e) => setActiveTab(e.target.value as DashboardTab)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {dashboardMenu.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              
              {renderContent()}
            </div>
          </main>
        </div>
      </Layout>
    );
  }

  // Dashboard Super Admin avec sidebar
  if (userRole === 'super_admin') {
    const superAdminMenu = [
      { id: 'overview' as SuperAdminTab, label: 'Vue d\'ensemble', icon: BarChart3 },
      { id: 'requests' as SuperAdminTab, label: 'Demandes', icon: Users },
      { id: 'reports' as SuperAdminTab, label: 'Signalements', icon: FileText },
      { id: 'profile' as SuperAdminTab, label: 'Mon Profil', icon: User },
      { id: 'settings' as SuperAdminTab, label: 'Paramètres', icon: Settings },
    ];

    const renderSuperAdminContent = () => {
      switch (superAdminActiveTab) {
        case 'overview':
          return <DashboardSuperAdmin />;
        case 'requests':
          return <GestionDemandes directorRequests={directorRequests} loadingRequests={loadingRequests} onApprove={handleApproveRequest} onReject={handleRejectRequest} />;
        case 'reports':
          return <MesSignalements />;
        case 'profile':
          return <MonProfil />;
        case 'settings':
          return <Parametres />;
        default:
          return null;
      }
    };

    return (
      <Layout>
        <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
          {/* Sidebar gauche - FIXE */}
          <aside className="w-64 bg-card border-r hidden md:flex flex-col flex-shrink-0 overflow-y-auto">
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Navigation</h3>
                <nav className="space-y-1">
                  {superAdminMenu.map((item) => (
                    <Button
                      key={item.id}
                      variant={superAdminActiveTab === item.id ? 'default' : 'ghost'}
                      className="w-full justify-start gap-2"
                      onClick={() => setSuperAdminActiveTab(item.id)}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  ))}
                </nav>
              </div>
              
              {/* Résumé rapide */}
              <div className="pt-4 border-t space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Statut</span>
                  <Badge variant="secondary">Super Admin</Badge>
                </div>
              </div>
            </div>
          </aside>

          {/* Contenu principal - SCROLLABLE */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8 pb-24 md:pb-8">
            <div className="max-w-5xl mx-auto space-y-6">
              {renderSuperAdminContent()}
            </div>

            {/* Navigation mobile - Barre fixe en bas */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t z-40">
              <div className="flex overflow-x-auto scrollbar-hide">
                {superAdminMenu.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSuperAdminActiveTab(item.id)}
                    className={`flex-shrink-0 flex-1 min-w-[70px] flex flex-col items-center justify-center py-3 px-2 transition-colors ${
                      superAdminActiveTab === item.id
                        ? 'text-primary bg-primary/10'
                        : 'text-muted-foreground hover:bg-accent/50'
                    }`}
                  >
                    <item.icon className="h-5 w-5 mb-1" />
                    <span className="text-xs text-center whitespace-nowrap">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </main>
        </div>
      </Layout>
    );
  }

  // Dashboard Municipal Admin avec sidebar
  if (userRole === 'municipal_admin') {
    const municipalMenu = [
      { id: 'overview' as MunicipalAdminTab, label: 'Vue d\'ensemble', icon: BarChart3 },
      { id: 'reports' as MunicipalAdminTab, label: 'Signalements', icon: FileText },
      { id: 'profile' as MunicipalAdminTab, label: 'Mon Profil', icon: User },
      { id: 'settings' as MunicipalAdminTab, label: 'Paramètres', icon: Settings },
    ];

    const renderMunicipalContent = () => {
      switch (municipalActiveTab) {
        case 'overview':
          return <DashboardMunicipalAdmin />;
        case 'reports':
          return <MesSignalements />;
        case 'profile':
          return <MonProfil />;
        case 'settings':
          return <Parametres />;
        default:
          return null;
      }
    };

    return (
      <Layout>
        <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
          {/* Sidebar gauche - FIXE */}
          <aside className="w-64 bg-card border-r hidden md:flex flex-col flex-shrink-0 overflow-y-auto">
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Navigation</h3>
                <nav className="space-y-1">
                  {municipalMenu.map((item) => (
                    <Button
                      key={item.id}
                      variant={municipalActiveTab === item.id ? 'default' : 'ghost'}
                      className="w-full justify-start gap-2"
                      onClick={() => setMunicipalActiveTab(item.id)}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  ))}
                </nav>
              </div>
              
              {/* Résumé rapide */}
              <div className="pt-4 border-t space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Zone</span>
                  <Badge variant="outline">{adminStats?.city || 'Non assignée'}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Statut</span>
                  <Badge variant="secondary">Admin Municipal</Badge>
                </div>
              </div>
            </div>
          </aside>

          {/* Contenu principal - SCROLLABLE */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8 pb-24 md:pb-8">
            <div className="max-w-5xl mx-auto space-y-6">
              {renderMunicipalContent()}
            </div>

            {/* Navigation mobile - Barre fixe en bas */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t z-40">
              <div className="flex overflow-x-auto scrollbar-hide">
                {municipalMenu.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setMunicipalActiveTab(item.id)}
                    className={`flex-shrink-0 flex-1 min-w-[70px] flex flex-col items-center justify-center py-3 px-2 transition-colors ${
                      municipalActiveTab === item.id
                        ? 'text-primary bg-primary/10'
                        : 'text-muted-foreground hover:bg-accent/50'
                    }`}
                  >
                    <item.icon className="h-5 w-5 mb-1" />
                    <span className="text-xs text-center whitespace-nowrap">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </main>
        </div>
      </Layout>
    );
  }

  return null;
}

// Composant pour les graphiques
function DashboardCharts({ reports }: { reports: any[] }) {
  const categoryData = Object.entries(
    reports.reduce((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([key, value]) => ({
    name: CATEGORY_LABELS[key as ReportCategory],
    icon: CATEGORY_ICONS[key as ReportCategory],
    count: value,
  }));

  const statusCounts = reports.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusData = [
    { name: "Signalé", value: statusCounts["reported"] || 0, color: "hsl(38, 92%, 50%)" },
    { name: "En cours", value: statusCounts["in_progress"] || 0, color: "hsl(210, 80%, 50%)" },
    { name: "Résolu", value: statusCounts["resolved"] || 0, color: "hsl(155, 45%, 28%)" },
    { name: "Rejeté", value: statusCounts["rejected"] || 0, color: "hsl(0, 72%, 51%)" },
  ].filter(s => s.value > 0);

  return (
    <>
      <StaggerContainer className="mb-8 grid gap-6 lg:grid-cols-2" staggerDelay={0.15}>
        <StaggerItem>
          <Card>
            <CardHeader><CardTitle className="font-display">Signalements par catégorie</CardTitle></CardHeader>
            <CardContent>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-12">Aucune donnée disponible</p>
              )}
            </CardContent>
          </Card>
        </StaggerItem>

        <StaggerItem>
          <Card>
            <CardHeader><CardTitle className="font-display">Répartition par statut</CardTitle></CardHeader>
            <CardContent>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {statusData.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-12">Aucune donnée disponible</p>
              )}
            </CardContent>
          </Card>
        </StaggerItem>
      </StaggerContainer>

      <ScrollReveal delay={0.3}>
        <Card>
          <CardHeader><CardTitle className="font-display">Signalements récents</CardTitle></CardHeader>
          <CardContent>
            {reports.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-3 font-medium">Problème</th>
                      <th className="pb-3 font-medium">Catégorie</th>
                      <th className="pb-3 font-medium">Ville</th>
                      <th className="pb-3 font-medium">Statut</th>
                      <th className="pb-3 font-medium text-right">Votes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.slice(0, 10).map((r, index) => (
                      <tr key={r.id} className="border-b last:border-0" style={{ animationDelay: `${index * 0.05}s` }}>
                        <td className="py-3 font-medium">{r.title}</td>
                        <td className="py-3">{CATEGORY_ICONS[r.category]} {CATEGORY_LABELS[r.category]}</td>
                        <td className="py-3">{r.city}</td>
                        <td className="py-3"><StatusBadge status={r.status} /></td>
                        <td className="py-3 text-right font-medium">{r.votes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-12">Aucun signalement pour le moment</p>
            )}
          </CardContent>
        </Card>
      </ScrollReveal>
    </>
  );
}
