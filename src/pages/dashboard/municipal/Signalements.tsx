import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { MunicipalBottomNav } from "@/components/layout/MunicipalBottomNav";
import { useMunicipalReports } from "@/hooks/useMunicipalReports";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { SignalementCard } from "@/components/dashboard/SignalementCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { CATEGORY_LABELS, type ReportCategory, type ReportStatus } from "@/types/report";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter, MapPin, Loader2, Grid3X3, List, ArrowLeft } from "lucide-react";

type ViewMode = "grid" | "list";

export default function MunicipalSignalements() {
  const navigate = useNavigate();
  const { reports, loading } = useMunicipalReports();
  const { user } = useCitizenAuth();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | "all">("all");
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus | "all">("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  // Status labels
  const statusLabelMap: Record<string, string> = {
    reported: "Signalé",
    pending: "En attente",
    in_progress: "En cours",
    confirmed: "Confirmé",
    resolved: "Résolu",
    rejected: "Rejeté"
  };

  // Status badge colors
  const getStatusBadgeClass = (status: string) => {
    const baseClass = "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold";
    const statusClasses: Record<string, string> = {
      reported: "bg-yellow-100 text-yellow-800",
      pending: "bg-amber-100 text-amber-800",
      in_progress: "bg-blue-100 text-blue-800",
      confirmed: "bg-green-100 text-green-800",
      resolved: "bg-emerald-500 text-white",
      rejected: "bg-red-100 text-red-800"
    };
    return `${baseClass} ${statusClasses[status] || statusClasses.reported}`;
  };

  // Filtrer les signalements
  const filteredReports = (reports || []).filter((report) => {
    const matchesSearch =
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      false;

    const matchesCategory = selectedCategory === "all" || report.category === selectedCategory;
    const matchesStatus = selectedStatus === "all" || report.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Stats
  const confirmedCount = reports.filter(r => r.status === 'confirmed').length;
  const inProgressCount = reports.filter(r => r.status === 'in_progress').length;
  const resolvedCount = reports.filter(r => r.status === 'resolved').length;
  const rejectedCount = reports.filter(r => r.status === 'rejected').length;
  const totalCount = reports.length;

  const categories = Object.entries(CATEGORY_LABELS) as [ReportCategory, string][];

  const statusOptions = [
    { value: "all", label: "Tous les statuts" },
    { value: "confirmed", label: "À traiter" },
    { value: "in_progress", label: "En cours" },
    { value: "resolved", label: "Résolus" },
    { value: "rejected", label: "⚠️ Contestés par citoyen" },
  ];

  return (
    <>
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/10 py-8 px-4 pb-20">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <ScrollReveal>
              <div className="space-y-4">
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour au dashboard
            </Button>
            
            <h1 className="text-4xl font-display font-bold">Signalements de votre zone</h1>
            <p className="text-muted-foreground">
              Gérez et suivez tous les signalements confirmés dans {user?.email?.split('@')[0]}
            </p>
          </div>
        </ScrollReveal>

        {/* Stats cards */}
        <ScrollReveal delay={0.1}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-sm text-gray-600">Total</p>
                  <p className="text-3xl font-bold">{totalCount}</p>
                </div>
                <div className="text-4xl opacity-20">📋</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-sm text-gray-600">À traiter</p>
                  <p className="text-3xl font-bold text-green-600">{confirmedCount}</p>
                </div>
                <div className="text-4xl opacity-20">⏳</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-sm text-gray-600">En cours</p>
                  <p className="text-3xl font-bold text-blue-600">{inProgressCount}</p>
                </div>
                <div className="text-4xl opacity-20">⚙️</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-sm text-gray-600">Résolus</p>
                  <p className="text-3xl font-bold text-emerald-600">{resolvedCount}</p>
                </div>
                <div className="text-4xl opacity-20">✅</div>
              </CardContent>
            </Card>

            <Card className={rejectedCount > 0 ? "border-red-300 bg-red-50" : ""}>
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-sm text-gray-600">⚠️ Contestés</p>
                  <p className={`text-3xl font-bold ${rejectedCount > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                    {rejectedCount}
                  </p>
                </div>
                <div className="text-4xl opacity-20">🔄</div>
              </CardContent>
            </Card>
          </div>
        </ScrollReveal>

        {/* Filters */}
        <ScrollReveal delay={0.2}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filtrer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Search */}
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-2 block">
                    <Search className="h-4 w-4 inline mr-2" />
                    Recherche
                  </label>
                  <Input
                    placeholder="Titre ou description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-2 block">
                    Catégorie
                  </label>
                  <Select value={selectedCategory} onValueChange={(val: any) => setSelectedCategory(val)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les catégories</SelectItem>
                      {categories.map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Status */}
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-2 block">
                    Statut
                  </label>
                  <Select value={selectedStatus} onValueChange={(val: any) => setSelectedStatus(val)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* View mode toggle */}
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-2 block">
                    Affichage
                  </label>
                  <div className="flex gap-2">
                    <Button
                      variant={viewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('grid')}
                      className="flex-1"
                    >
                      <Grid3X3 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('list')}
                      className="flex-1"
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Results count */}
              <div className="pt-2 border-t">
                <p className="text-sm text-gray-600">
                  {filteredReports.length} signalement{filteredReports.length !== 1 ? 's' : ''} trouvé{filteredReports.length !== 1 ? 's' : ''}
                </p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        {/* Loading state */}
        {loading && (
          <div className="flex justify-center py-12">
            <div className="text-center space-y-4">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="text-gray-600">Chargement des signalements...</p>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && filteredReports.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center space-y-4">
              <div className="text-4xl opacity-20">🔍</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Aucun signalement trouvé</h3>
                <p className="text-gray-600 mt-1">
                  {searchTerm || selectedCategory !== "all" || selectedStatus !== "all"
                    ? "Aucun signalement ne correspond à vos critères de recherche."
                    : "Aucun signalement disponible pour votre zone."}
                </p>
              </div>
              {(searchTerm || selectedCategory !== "all" || selectedStatus !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("all");
                    setSelectedStatus("all");
                  }}
                >
                  Réinitialiser les filtres
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Grid view */}
        {!loading && filteredReports.length > 0 && viewMode === 'grid' && (
          <ScrollReveal delay={0.3}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <StaggerContainer>
                {filteredReports.map((report) => (
                  <StaggerItem key={report.id}>
                    <SignalementCard
                      id={report.id}
                      title={report.title}
                      description={report.description || ""}
                      category={report.category}
                      status={report.status}
                      city={report.city}
                      createdAt={report.createdAt}
                      imageUrl={report.imageUrl}
                      showAction={false}
                      rejectionReason={(report as any).rejectionReason}
                      statusLabelMap={statusLabelMap}
                      getStatusBadgeClass={getStatusBadgeClass}
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>
          </ScrollReveal>
        )}

        {/* List view */}
        {!loading && filteredReports.length > 0 && viewMode === 'list' && (
          <ScrollReveal delay={0.3}>
            <div className="space-y-2">
              <StaggerContainer>
                {filteredReports.map((report) => (
                  <StaggerItem key={report.id}>
                    <Card 
                      className="cursor-pointer hover:shadow-md hover:border-primary transition-all"
                      onClick={() => navigate(`/dashboard/signalement/${report.id}`)}
                    >
                      <CardContent className="py-4 px-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start gap-3">
                              {report.imageUrl && (
                                <img
                                  src={report.imageUrl}
                                  alt={report.title}
                                  className="h-16 w-16 object-cover rounded flex-shrink-0"
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold truncate">{report.title}</h3>
                                <p className="text-sm text-gray-600 truncate">{report.description}</p>
                                <div className="flex items-center gap-2 mt-2 flex-wrap">
                                  <Badge variant="outline" className="text-xs">
                                    {CATEGORY_LABELS[report.category as ReportCategory] || report.category}
                                  </Badge>
                                  <Badge className={`text-xs ${getStatusBadgeClass(report.status)}`}>
                                    {statusLabelMap[report.status]}
                                  </Badge>
                                  <span className="text-xs text-gray-500 flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {report.city}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/dashboard/signalement/${report.id}`);
                            }}
                          >
                            Voir détails
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>
          </ScrollReveal>
        )}
          </div>
        </div>
      </Layout>
      <MunicipalBottomNav
        activeTab="reports"
        onTabChange={(tab) => {
          navigate('/dashboard', { state: { tab } });
        }}
      />
    </>
  );
}