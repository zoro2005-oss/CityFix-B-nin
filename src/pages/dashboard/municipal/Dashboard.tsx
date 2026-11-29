import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SignalementCard } from "@/components/dashboard/SignalementCard";
import { useMunicipalReports } from "@/hooks/useMunicipalReports";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";
import { AlertTriangle, CheckCircle, CheckCircle2, ClipboardList, Clock, FileText, Wrench } from "lucide-react";
import { StatCard } from "@/components/design/StatCard";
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
  const { municipal: user } = useMunicipalAuth();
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
    const baseClass = "inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold transition-all";
    const statusClasses: Record<string, string> = {
      reported: "border-border bg-muted text-muted-foreground",
      pending: "border-warning/25 bg-warning/10 text-warning",
      in_progress: "border-info/25 bg-info/10 text-info",
      confirmed: "border-success/25 bg-success/10 text-success",
      resolved: "border-success/25 bg-success/10 text-success",
      rejected: "border-destructive/25 bg-destructive/10 text-destructive"
    };
    return `${baseClass} ${statusClasses[status] || statusClasses.reported}`;
  };

  // Stats de la zone
  const confirmedCount = zoneReports.filter(r => r.status === 'confirmed').length;
  const inProgressCount = zoneReports.filter(r => r.status === 'in_progress').length;
  const resolvedCount = zoneReports.filter(r => r.status === 'resolved').length;
  const rejectedCount = zoneReports.filter(r => r.status === 'rejected').length;

  // Filtrer par sections workflow
  const reportsToHandle = zoneReports.filter(r => r.status === 'confirmed');
  const reportsInProgress = zoneReports.filter(r => r.status === 'in_progress');
  const reportsResolved = zoneReports.filter(r => r.status === 'resolved');
  const reportsRejected = zoneReports.filter(r => r.status === 'rejected');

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
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur lors de la mise à jour");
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
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur lors de la mise à jour");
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
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ScrollReveal>
          <StatCard label="Total signalements" value={zoneReports.length} icon={FileText} tone="green" />
        </ScrollReveal>
        <ScrollReveal delay={0.1}>
          <StatCard label="À traiter" value={confirmedCount} icon={Clock} tone="orange" />
        </ScrollReveal>
        <ScrollReveal delay={0.2}>
          <StatCard label="En cours" value={inProgressCount} icon={CheckCircle} tone="blue" />
        </ScrollReveal>
        <ScrollReveal delay={0.3}>
          <StatCard label="Résolus" value={resolvedCount} icon={CheckCircle2} tone="green" />
        </ScrollReveal>
      </div>
      {rejectedCount > 0 && (
        <ScrollReveal delay={0.35}>
          <StatCard label="Contestés" value={rejectedCount} icon={AlertTriangle} tone="orange" />
        </ScrollReveal>
      )}

      {/* SECTION 1: SIGNALEMENTS À TRAITER (confirmed) */}
      <ScrollReveal delay={0.4}>
        <Card className="cf-card overflow-hidden">
          <CardHeader className="border-b bg-warning/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="cf-section-title text-lg">
                  <ClipboardList className="h-5 w-5 text-warning" aria-hidden="true" />
                  Signalements à traiter
                </CardTitle>
                <p className="mt-1 pl-3 text-sm text-muted-foreground">
                  {confirmedCount} signalement{confirmedCount !== 1 ? 's' : ''} validé{confirmedCount !== 1 ? 's' : ''} par le SuperAdmin
                </p>
              </div>
              <Badge variant="outline" className="border-warning/25 bg-card text-warning">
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
        <Card className="cf-card overflow-hidden">
          <CardHeader className="border-b bg-info/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="cf-section-title text-lg">
                  <Wrench className="h-5 w-5 text-info" aria-hidden="true" />
                  En cours de traitement
                </CardTitle>
                <p className="mt-1 pl-3 text-sm text-muted-foreground">
                  {inProgressCount} signalement{inProgressCount !== 1 ? 's' : ''} en cours de résolution
                </p>
              </div>
              <Badge variant="outline" className="border-info/25 bg-card text-info">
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
        <Card className="cf-card overflow-hidden">
          <CardHeader className="border-b bg-success/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="cf-section-title text-lg">
                  <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
                  Résolus
                </CardTitle>
                <p className="mt-1 pl-3 text-sm text-muted-foreground">
                  {resolvedCount} signalement{resolvedCount !== 1 ? 's' : ''} résolu{resolvedCount !== 1 ? 's' : ''}
                </p>
              </div>
              <Badge variant="outline" className="border-success/25 bg-card text-success">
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

      {/* SECTION 4: CONTESTÉS PAR LE CITOYEN (rejected) */}
      {reportsRejected.length > 0 && (
        <ScrollReveal delay={0.7}>
          <Card className="cf-card overflow-hidden">
            <CardHeader className="border-b bg-destructive/10">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="cf-section-title text-lg text-destructive">
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                    Contestés par les citoyens
                  </CardTitle>
                  <p className="mt-1 pl-3 text-sm text-destructive/90">
                    {rejectedCount} signalement{rejectedCount !== 1 ? 's' : ''} contesté{rejectedCount !== 1 ? 's' : ''} — le citoyen indique que le problème n’est pas résolu
                  </p>
                </div>
                <Badge variant="outline" className="border-destructive/25 bg-card text-destructive">
                  {rejectedCount}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid gap-4 p-6">
                {reportsRejected.map((report) => (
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
                    rejectionReason={report.rejectionReason}
                    statusLabelMap={statusLabelMap}
                    getStatusBadgeClass={getStatusBadgeClass}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      )}
    </div>
  );
}
