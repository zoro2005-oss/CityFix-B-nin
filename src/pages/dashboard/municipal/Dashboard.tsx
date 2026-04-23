import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SignalementCard } from "@/components/dashboard/SignalementCard";
import { useMunicipalReports } from "@/hooks/useMunicipalReports";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { FileText, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

interface ZoneReport {
  id: string;
  title: string;
  category: string;
  status: string;
  createdAt: string;
  city: string;
  description?: string;
  imageUrl?: string;
}

export default function DashboardMunicipalAdmin() {
  const { reports: zoneReports, loading, refetch, updateStatus } = useMunicipalReports();
  const { user } = useCitizenAuth();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Status label mapping
  const statusLabelMap: Record<string, string> = {
    reported: "Signalé",
    pending: "En attente",
    in_progress: "En cours",
    confirmed: "Confirmé",
    resolved: "Résolu",
    rejected: "Rejeté"
  };

  // Status badge color mapping
  const getStatusBadgeClass = (status: string) => {
    const baseClass = "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold transition-all";
    const statusClasses: Record<string, string> = {
      reported: "bg-yellow-100 text-yellow-800 border border-yellow-200",
      pending: "bg-amber-100 text-amber-800 border border-amber-200",
      in_progress: "bg-blue-100 text-blue-800 border border-blue-200",
      confirmed: "bg-green-100 text-green-800 border border-green-200",
      resolved: "bg-emerald-500 text-white border border-emerald-600",
      rejected: "bg-red-100 text-red-800 border border-red-200"
    };
    return `${baseClass} ${statusClasses[status] || statusClasses.reported}`;
  };

  // Stats de la zone
  const confirmedCount = zoneReports.filter(r => r.status === 'confirmed').length;
  const inProgressCount = zoneReports.filter(r => r.status === 'in_progress').length;
  const resolvedCount = zoneReports.filter(r => r.status === 'resolved').length;

  // Filtrer par sections workflow
  const reportsToHandle = zoneReports.filter(r => r.status === 'confirmed'); // À traiter
  const reportsInProgress = zoneReports.filter(r => r.status === 'in_progress'); // En cours
  const reportsResolved = zoneReports.filter(r => r.status === 'resolved'); // Résolus

  console.log('📊 Zone Reports:', zoneReports);
  console.log('👤 User:', user);
  console.log('✅ Confirmed:', confirmedCount, reportsToHandle);

  // Mettre à jour le statut vers "resolved"
  const handleResolve = async (reportId: string) => {
    if (!user) return;
    
    try {
      setUpdatingId(reportId);
      await updateStatus(reportId, 'resolved');
      toast.success("✅ Signalement marqué comme résolu");
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de la mise à jour");
    } finally {
      setUpdatingId(null);
    }
  };

  // Mettre à jour le statut vers "in_progress"
  const handleInProgress = async (reportId: string) => {
    if (!user) return;
    
    try {
      setUpdatingId(reportId);
      await updateStatus(reportId, 'in_progress');
      toast.success("🔧 Signalement marqué comme en cours");
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de la mise à jour");
    } finally {
      setUpdatingId(null);
    }
  };

  // Report Card Component (now using the centralized SignalementCard)
  // This is no longer needed - we use SignalementCard from components/dashboard

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Tableau de bord</h2>
          <p className="text-muted-foreground mt-1">
            Vue d'ensemble de votre zone de compétence
          </p>
        </div>
      </ScrollReveal>

      {/* Stats rapides */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ScrollReveal>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-primary/10 p-3">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{zoneReports.length}</p>
                <p className="text-sm text-muted-foreground">Total signalements</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-yellow-100 p-3">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{confirmedCount}</p>
                <p className="text-sm text-muted-foreground">À traiter</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-blue-100 p-3">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{inProgressCount}</p>
                <p className="text-sm text-muted-foreground">En cours</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.3}>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-green-100 p-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{resolvedCount}</p>
                <p className="text-sm text-muted-foreground">Résolus</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* SECTION 1: SIGNALEMENTS À TRAITER (confirmed) */}
      <ScrollReveal delay={0.4}>
        <Card className="border-2 shadow-lg border-yellow-200">
          <CardHeader className="bg-gradient-to-r from-yellow-50 to-amber-50 border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-display flex items-center gap-2">
                  <span className="text-2xl">📋</span>
                  Signalements à traiter
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {confirmedCount} signalement{confirmedCount !== 1 ? 's' : ''} valides par le SuperAdmin
                </p>
              </div>
              <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1">
                {confirmedCount}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : reportsToHandle.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <CheckCircle className="h-12 w-12 text-green-500 mb-3" />
                <p className="text-muted-foreground">Aucun signalement à traiter pour le moment</p>
              </div>
            ) : (
              <div className="grid gap-4 p-6">
                {reportsToHandle.map((report) => (
                  <SignalementCard
                    key={report.id}
                    id={report.id}
                    title={report.title}
                    description={report.description}
                    category={report.category}
                    status={report.status}
                    city={report.city}
                    createdAt={report.createdAt}
                    imageUrl={report.imageUrl}
                    actionLabel="Prendre en charge"
                    actionStatus="in_progress"
                    onAction={() => handleInProgress(report.id)}
                    isLoading={updatingId === report.id}
                    showAction={true}
                    statusLabelMap={statusLabelMap}
                    getStatusBadgeClass={getStatusBadgeClass}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* SECTION 2: EN COURS DE TRAITEMENT (in_progress) */}
      <ScrollReveal delay={0.5}>
        <Card className="border-2 shadow-lg border-blue-200">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-display flex items-center gap-2">
                  <span className="text-2xl">🔧</span>
                  En cours de traitement
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {inProgressCount} signalement{inProgressCount !== 1 ? 's' : ''} en cours de résolution
                </p>
              </div>
              <Badge className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1">
                {inProgressCount}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {reportsInProgress.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Clock className="h-12 w-12 text-blue-400 mb-3" />
                <p className="text-muted-foreground">Aucun signalement en cours</p>
              </div>
            ) : (
              <div className="grid gap-4 p-6">
                {reportsInProgress.map((report) => (
                  <SignalementCard
                    key={report.id}
                    id={report.id}
                    title={report.title}
                    description={report.description}
                    category={report.category}
                    status={report.status}
                    city={report.city}
                    createdAt={report.createdAt}
                    imageUrl={report.imageUrl}
                    actionLabel="Marquer résolu"
                    actionStatus="resolved"
                    onAction={() => handleResolve(report.id)}
                    isLoading={updatingId === report.id}
                    showAction={String(report.claimedBy) === String(user?.id)}
                    claimedByOther={report.claimedBy != null && String(report.claimedBy) !== String(user?.id)}
                    statusLabelMap={statusLabelMap}
                    getStatusBadgeClass={getStatusBadgeClass}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* SECTION 3: RÉSOLUS (resolved) */}
      <ScrollReveal delay={0.6}>
        <Card className="border-2 shadow-lg border-green-200">
          <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-display flex items-center gap-2">
                  <span className="text-2xl">✅</span>
                  Résolus
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {resolvedCount} signalement{resolvedCount !== 1 ? 's' : ''} resolus
                </p>
              </div>
              <Badge className="bg-green-500 hover:bg-green-600 text-white px-3 py-1">
                {resolvedCount}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {reportsResolved.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FileText className="h-12 w-12 text-gray-400 mb-3" />
                <p className="text-muted-foreground">Aucun signalement résolu pour le moment</p>
              </div>
            ) : (
              <div className="grid gap-4 p-6">
                {reportsResolved.map((report) => (
                  <SignalementCard
                    key={report.id}
                    id={report.id}
                    title={report.title}
                    description={report.description}
                    category={report.category}
                    status={report.status}
                    city={report.city}
                    createdAt={report.createdAt}
                    imageUrl={report.imageUrl}
                    showAction={false}
                    statusLabelMap={statusLabelMap}
                    getStatusBadgeClass={getStatusBadgeClass}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}
