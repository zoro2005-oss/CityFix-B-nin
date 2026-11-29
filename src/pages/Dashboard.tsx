import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { StatsCards } from "@/components/reports/StatsCards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { ReportCard } from "@/components/reports/ReportCard";
import { SectionHeading } from "@/components/design/SectionHeading";
import { ActivityList, type ActivityItem } from "@/components/design/ActivityList";
import { CategoryIcon } from "@/components/design/CategoryIcon";
import { MobileMenuSheet } from "@/components/dashboard/MobileMenuSheet";
import { MunicipalMobileMenuSheet } from "@/components/dashboard/MunicipalMobileMenuSheet";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { CATEGORY_LABELS, CATEGORY_ICONS, type Report, type ReportCategory, STATUS_LABELS } from "@/types/report";
import { useReports } from "@/hooks/useReports";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { api } from "@/integrations/api/client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Loader2, Users, Clock, CheckCircle, XCircle, UserX, Building2, AlertCircle, FileText, User, Settings, HelpCircle, Home, BarChart3, Briefcase, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { useNavigate, useLocation } from "react-router-dom";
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
      if (["overview", "profile", "settings", "help", "reports"].includes(location.state.tab)) {
        setActiveTab(location.state.tab as DashboardTab);
      }
    }
  }, [location.state]);

  // Synchroniser municipalActiveTab avec l'URL courante
  useEffect(() => {
    if (location.pathname === '/dashboard/signalements-zone') {
      setMunicipalActiveTab('reports');
    } else if (location.pathname.match(/\/dashboard\/signalement\/[^/]+$/)) {
      setMunicipalActiveTab('reports');
    } else if (location.pathname === '/dashboard') {
      // ne pas écraser si déjà sur un tab
    }
  }, [location.pathname]);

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

  const recentReports = [...reports]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);
  const activityItems: ActivityItem[] = reports.slice(0, 5).map((report) => {
    const value = formatDistanceToNow(new Date(report.createdAt), { addSuffix: true, locale: fr });
    return {
      id: report.id,
      title: report.title,
      detail: `${STATUS_LABELS[report.status]} · ${report.city}`,
      time: value.charAt(0).toUpperCase() + value.slice(1),
    };
  });

  const handleApproveRequest = async (requestId: string) => {
    if (!token) return;
    try {
      await api.approveDirectorRequest(token, requestId);
      toast.success("Demande approuvée");
      loadDirectorRequests();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur lors de l'approbation");
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    if (!token) return;
    try {
      await api.rejectDirectorRequest(token, requestId);
      toast.success("Demande rejetée");
      loadDirectorRequests();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur lors du rejet");
    }
  };

  const handleUpdateStatus = async (reportId: string, status: string) => {
    if (!token) return;
    try {
      await api.updateReportStatus(token, reportId, status);
      toast.success("Statut mis à jour");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur lors de la mise à jour");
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
            <ScrollReveal className="space-y-8">
              <section className="relative overflow-hidden rounded-[24px] border border-border/60 bg-card/70 p-6 shadow-[0_14px_45px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]">
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-primary/10 blur-2xl" aria-hidden="true" />
                <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Espace citoyen</p>
                    <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                      Bonjour, <span className="text-primary">{user?.full_name?.split(" ")[0] ?? "citoyen"}</span>
                    </h1>
                    <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                      Voici l’état de vos signalements et de l’activité dans votre ville.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button className="rounded-full" onClick={() => navigate('/signaler')}>
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      Nouveau signalement
                    </Button>
                    <Button variant="outline" className="rounded-full" onClick={() => navigate('/signalements')}>
                      Mes signalements
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </section>

              <section aria-labelledby="stats-title">
                <h2 id="stats-title" className="sr-only">Statistiques de la plateforme</h2>
                <StatsCards />
              </section>

              {!isLoading && <DashboardCharts reports={reports} />}

              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
                <section>
                  <SectionHeading
                    title="Signalements récents"
                    subtitle="Les derniers signalements remontés par la communauté"
                    action={
                      <Button variant="ghost" size="sm" className="gap-2 rounded-full" onClick={() => navigate('/signalements')}>
                        Voir tout <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    }
                  />
                  {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Chargement des signalements" />
                    </div>
                  ) : recentReports.length > 0 ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                      {recentReports.map((report) => <ReportCard key={report.id} report={report} />)}
                    </div>
                  ) : (
                    <p className="cf-card p-8 text-center text-sm text-muted-foreground">Aucun signalement pour le moment.</p>
                  )}
                </section>

                <aside className="space-y-6">
                  <div className="cf-card p-6">
                    <h3 className="cf-section-title text-lg">Activité récente</h3>
                    <div className="mt-5">
                      <ActivityList items={activityItems} />
                    </div>
                  </div>
                </aside>
              </div>
            </ScrollReveal>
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
      <Layout
        sidebarItems={dashboardMenu.map((item) => ({
          id: item.id,
          label: item.label,
          icon: item.icon,
          active: activeTab === item.id,
          onClick: () => setActiveTab(item.id),
        }))}
      >
        <div className="container py-8">
          {renderContent()}
        </div>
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
            onBack={() => navigate('/dashboard')}
          />
        );
      }

      // Vérifier si on est sur /dashboard/signalements-zone
      if (location.pathname === '/dashboard/signalements-zone') {
        return <SignalementsZone />;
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
      <Layout
        municipalActiveTab={getMunicipalTabForLayout()}
        municipalOnTabChange={(tab) => setMunicipalActiveTab(tab as MunicipalAdminTab)}
        sidebarItems={municipalMenu.map((item) => ({
          id: item.id,
          label: item.label,
          icon: item.icon,
          active: municipalActiveTab === item.id,
          onClick: () => {
            setMunicipalActiveTab(item.id);
            navigate(item.id === 'reports' || item.id === 'zone' ? '/dashboard/signalements-zone' : '/dashboard');
          },
        }))}
      >
        <div className="container py-8">
          {renderMunicipalContent()}
        </div>
        <MunicipalMobileMenuSheet
          municipalMenu={municipalMenu}
          activeTab={municipalActiveTab}
          onTabChange={setMunicipalActiveTab}
          onSignOut={signOut}
          city={adminStats?.city}
          category={user?.category ? CATEGORY_LABELS[user.category as ReportCategory] : undefined}
        />
      </Layout>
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
function DashboardCharts({ reports }: { reports: Report[] }) {
  const categoryData = Object.entries(
    reports.reduce((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([key, value]) => ({
    name: CATEGORY_LABELS[key as ReportCategory],
    count: value,
  }));

  const statusCounts = reports.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusData = [
    { name: "En attente de validation", value: (statusCounts["reported"] || 0) + (statusCounts["pending"] || 0) + (statusCounts["in_progress"] || 0), color: "hsl(var(--warning))" },
    { name: "Validé", value: statusCounts["confirmed"] || 0, color: "hsl(var(--success))" },
    { name: "Résolu", value: statusCounts["resolved"] || 0, color: "hsl(var(--primary))" },
    { name: "Rejeté", value: statusCounts["rejected"] || 0, color: "hsl(var(--destructive))" },
  ].filter(s => s.value > 0);

  return (
    <>
      <StaggerContainer className="mb-8 grid gap-6 lg:grid-cols-2" staggerDelay={0.15}>
        <StaggerItem>
          <Card className="cf-card">
            <CardHeader><CardTitle>Signalements par catégorie</CardTitle></CardHeader>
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
          <Card className="cf-card">
            <CardHeader><CardTitle>Répartition par statut</CardTitle></CardHeader>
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

    </>
  );
}
