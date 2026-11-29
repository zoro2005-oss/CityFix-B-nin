import { useEffect, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { StatsCards } from "@/components/reports/StatsCards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ReportCard } from "@/components/reports/ReportCard";
import { SectionHeading } from "@/components/design/SectionHeading";
import { ActivityList, type ActivityItem } from "@/components/design/ActivityList";
import { MobileMenuSheet } from "@/components/dashboard/MobileMenuSheet";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { CATEGORY_LABELS, type Report, type ReportCategory, STATUS_LABELS } from "@/types/report";
import { useReports } from "@/hooks/useReports";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Loader2, FileText, User, Settings, HelpCircle, Home, ArrowRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import MesSignalements from "./dashboard/MesSignalements";
import MonProfil from "./dashboard/MonProfil";
import Parametres from "./dashboard/Parametres";
import AideSupport from "./dashboard/AideSupport";

export type DashboardTab = 'overview' | 'reports' | 'profile' | 'settings' | 'help';

interface DashboardProps {
  initialTab?: DashboardTab;
}

export default function Dashboard({ initialTab = 'overview' }: DashboardProps) {
  const { user, role, loading: authLoading, signOut } = useCitizenAuth();
  const { data: reports = [], isLoading } = useReports(role);
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const navigate = useNavigate();

  useEffect(() => setActiveTab(initialTab), [initialTab]);

  const userRole = role;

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
