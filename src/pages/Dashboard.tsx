import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { MunicipalBottomNav } from "@/components/layout/MunicipalBottomNav";
import { StatsCards } from "@/components/reports/StatsCards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { MobileMenuSheet } from "@/components/dashboard/MobileMenuSheet";
import { MunicipalMobileMenuSheet } from "@/components/dashboard/MunicipalMobileMenuSheet";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { CATEGORY_LABELS, CATEGORY_ICONS, ReportCategory, STATUS_LABELS } from "@/types/report";
import { useReports } from "@/hooks/useReports";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { api } from "@/integrations/api/client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Loader2, Users, Clock, CheckCircle, XCircle, UserX, Building2, AlertCircle, FileText, User, Settings, HelpCircle, Home, BarChart3, Briefcase } from "lucide-react";
import { toast } from "sonner";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import MesSignalements from "./dashboard/MesSignalements";
import MonProfil from "./dashboard/MonProfil";
import Parametres from "./dashboard/Parametres";
import AideSupport from "./dashboard/AideSupport";
import DashboardMunicipalAdmin from "./dashboard/municipal/Dashboard";
import SignalementsZone from "./dashboard/SignalementsZone";
import SignalementDetail from "./dashboard/municipal/SignalementDetail";
// Super Admin components are now in separate route system
// import SuperAdminDashboard from "./superadmin/Dashboard";
// import SuperAdminGestionDemandes from "./superadmin/GestionDemandes";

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

export type DashboardTab = 'overview' | 'reports' | 'profile' | 'settings' | 'help';
export type MunicipalAdminTab = 'overview' | 'zone' | 'reports' | 'profile' | 'settings' | 'signalement-detail';
type SuperAdminTab = 'overview' | 'requests' | 'reports' | 'profile' | 'settings';

export default function Dashboard() {
  const { user, role, token, loading: authLoading, signOut } = useCitizenAuth();
  const { data: reports = [], isLoading } = useReports(role);
  const { isOpen: mobileMenuOpen, onOpenChange: setMobileMenuOpen } = useMobileMenu();
  const [directorRequests, setDirectorRequests] = useState<DirectorRequest[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [municipalActiveTab, setMunicipalActiveTab] = useState<MunicipalAdminTab>('overview');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [superAdminActiveTab, setSuperAdminActiveTab] = useState<SuperAdminTab>('overview');
  const navigate = useNavigate();
  const location = useLocation();

  const userRole = role;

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

  useEffect(() => {
    if ((userRole === 'municipal_admin' || userRole === 'super_admin') && token) {
      loadAdminStats();
    }
    if (userRole === 'super_admin' && token) {
      loadDirectorRequests();
    }
  }, [userRole, token]);

  // Synchroniser municipalActiveTab avec location.state
  useEffect(() => {
    if (location.state?.tab) {
      setMunicipalActiveTab(location.state.tab as MunicipalAdminTab);
    }
  }, [location.state]);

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
  // TODO: Implémenter la logique directorRequest quand nécessaire
  // if (userRole === 'citizen' && directorRequest?.status === 'pending') {
  //   ...
  // }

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
          return <MesSignalements showLayout={false} />;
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
              {renderContent()}
            </div>
          </main>
        </div>

        {/* Menu mobile Sheet */}
        <MobileMenuSheet
          dashboardMenu={dashboardMenu}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onSignOut={signOut}
          reportsLength={reports.length}
        />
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
      // Vérifier si on est sur /dashboard/signalement/:id
      const signalementMatch = location.pathname.match(/\/dashboard\/signalement\/([^/]+)$/);
      const reportId = signalementMatch?.[1] || null;

      if (reportId) {
        return (
          <SignalementDetail 
            embeddedId={reportId} 
            onBack={() => navigate('/dashboard/signalements-zone')}
          />
        );
      }

      switch (municipalActiveTab) {
        case 'overview':
          return <DashboardMunicipalAdmin />;
        case 'zone':
          return <SignalementsZone />;
        case 'reports':
          return <SignalementsZone />;
        case 'profile':
          return <MonProfil />;
        case 'settings':
          return <Parametres />;
        default:
          return null;
      }
    };

    // Mapper municipalActiveTab vers les onglets que MunicipalBottomNav peut afficher
    const getMunicipalTabForLayout = (): 'overview' | 'zone' | 'reports' | 'profile' => {
      if (municipalActiveTab === 'settings' || municipalActiveTab === 'signalement-detail') {
        return 'overview';
      }
      return municipalActiveTab as 'overview' | 'zone' | 'reports' | 'profile';
    };

    return (
      <>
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
                  <span className="text-xs text-muted-foreground flex items-center gap-2">
                    <Briefcase className="h-3 w-3" />
                    Catégorie
                  </span>
                  <Badge variant="outline" className="bg-violet-100 text-violet-700 border-violet-200 hover:bg-violet-100">
                    {user?.category ? CATEGORY_LABELS[user.category as ReportCategory] : 'Non définie'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Statut</span>
                  <Badge variant="secondary">Admin Municipal</Badge>
                </div>
              </div>
            </div>
          </aside>

          {/* Contenu principal - SCROLLABLE */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8 pb-20 md:pb-8">
            <div className="max-w-5xl mx-auto space-y-6">
              {renderMunicipalContent()}
            </div>
          </main>
        </div>

        {/* Menu mobile Sheet */}
        <MunicipalMobileMenuSheet
          municipalMenu={municipalMenu}
          activeTab={municipalActiveTab}
          onTabChange={setMunicipalActiveTab}
          onSignOut={signOut}
          city={adminStats?.city}
          category={user?.category ? CATEGORY_LABELS[user.category as ReportCategory] : undefined}
        />
        </Layout>
        <MunicipalBottomNav
          activeTab={getMunicipalTabForLayout() as 'overview' | 'zone' | 'reports'}
          onTabChange={(tab) => setMunicipalActiveTab(tab as MunicipalAdminTab)}
        />
      </>
    );
  }

  // Dashboard Super Admin
  if (userRole === 'super_admin') {
    return (
      <Layout>
        <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="max-w-5xl mx-auto space-y-6">
              <h1 className="font-display text-3xl font-bold">Dashboard Super Admin</h1>
              <p className="text-muted-foreground">Gerez les signalements et les demandes de dirigeants</p>
              {/* Stats */}
              {adminStats && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <Card><CardContent className="pt-6"><p className="text-2xl font-bold">{adminStats.totalReports ?? 0}</p><p className="text-sm text-muted-foreground">Total signalements</p></CardContent></Card>
                  <Card><CardContent className="pt-6"><p className="text-2xl font-bold">{adminStats.pendingReports ?? 0}</p><p className="text-sm text-muted-foreground">En attente</p></CardContent></Card>
                  <Card><CardContent className="pt-6"><p className="text-2xl font-bold">{adminStats.pendingRequests ?? 0}</p><p className="text-sm text-muted-foreground">Demandes dirigeants</p></CardContent></Card>
                </div>
              )}
              {/* Signalements a valider */}
              <Card>
                <CardHeader><CardTitle>Signalements en attente de validation</CardTitle></CardHeader>
                <CardContent>
                  {reports.filter(r => r.status === 'pending').length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">Aucun signalement en attente</p>
                  ) : (
                    <div className="space-y-4">
                      {reports.filter(r => r.status === 'pending').map(r => (
                        <div key={r.id} className="border rounded-lg p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold">{r.title}</h3>
                              <p className="text-sm text-muted-foreground">{r.city} - {r.address}</p>
                              <p className="text-sm mt-1">{r.description}</p>
                            </div>
                            <StatusBadge status={r.status} />
                          </div>
                          {r.imageUrl && (
                            <img src={r.imageUrl} alt={r.title} className="w-full max-h-48 object-cover rounded-lg" />
                          )}
                          {r.audioUrl && (
                            <div className="p-3 bg-muted/50 rounded-lg">
                              <p className="text-xs font-medium mb-2">Note audio</p>
                              <audio controls src={r.audioUrl} className="w-full h-8" />
                            </div>
                          )}
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleUpdateStatus(r.id, 'confirmed')}>
                              Valider
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus(r.id, 'rejected')}>
                              Rejeter
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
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
    { name: "En attente de validation", value: (statusCounts["reported"] || 0) + (statusCounts["pending"] || 0) + (statusCounts["in_progress"] || 0), color: "hsl(38, 92%, 50%)" },
    { name: "Validé", value: statusCounts["confirmed"] || 0, color: "hsl(155, 45%, 28%)" },
    { name: "Résolu", value: statusCounts["resolved"] || 0, color: "hsl(155, 65%, 38%)" },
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
