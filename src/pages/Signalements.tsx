import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { ReportCard } from "@/components/reports/ReportCard";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { SectionHeading } from "@/components/design/SectionHeading";
import { CATEGORY_LABELS, STATUS_LABELS, type ReportCategory, type ReportStatus } from "@/types/report";
import { Search, MapPin, Loader2, List } from "lucide-react";

export default function Signalements({
  showLayout = true,
  readOnly = false,
  municipalShell = false,
}: {
  showLayout?: boolean;
  readOnly?: boolean;
  municipalShell?: boolean;
}) {
  const { reports, loading } = useReportsBackend();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get("q") ?? "";
  const setSearchTerm = (value: string) => setSearchParams(value ? { q: value } : {});
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | "all">("all");
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus | "all">("all");

  // Filtrer UNIQUEMENT les signalements résolus
  // (confirmés par le citoyen OU simplement résolus)
  const validatedReports = (reports || []).filter(r => 
    r.status === 'resolved'
  );

  // Appliquer les filtres de recherche sur les signalements validés
  const filteredReports = validatedReports.filter((report) => {
    const matchesSearch =
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.city.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || report.category === selectedCategory;
    const matchesStatus = selectedStatus === "all" || report.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = Object.entries(CATEGORY_LABELS) as [ReportCategory, string][];
  
  // Options de statut visibles publiquement uniquement
  const statusOptions = [
    { value: "all", label: "Tous les résolus" },
    { value: "resolved", label: "Résolu" },
  ];

  const content = (
      <div className="container py-8">
        {/* Header */}
        <ScrollReveal className="mb-8">
          <SectionHeading
            title="Liste des signalements"
            subtitle="Consultez tous les problèmes signalés par les citoyens"
          />
        </ScrollReveal>

        {/* Filters */}
        <ScrollReveal delay={0.1}>
          <Card className="cf-card mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-end">
              {/* Search */}
              <div className="flex-1">
                <label className="mb-2 block text-sm font-medium">Rechercher</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Titre, description, ville..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-11 rounded-full pl-10"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <label className="mb-2 block text-sm font-medium">Catégorie</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as ReportCategory | "all")}
                  className="h-11 rounded-xl border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="all">Toutes les catégories</option>
                  {categories.map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="mb-2 block text-sm font-medium">Statut</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as ReportStatus | "all")}
                  className="h-11 rounded-xl border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Reset */}
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("all");
                  setSelectedStatus("all");
                }}
              >
                Réinitialiser
              </Button>
            </div>

            {/* Active filters */}
            {(selectedCategory !== "all" || selectedStatus !== "all") && (
              <div className="mt-4 flex flex-wrap gap-2">
                {selectedCategory !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {CATEGORY_LABELS[selectedCategory]}
                    <button
                      type="button"
                      aria-label="Retirer le filtre catégorie"
                      onClick={() => setSelectedCategory("all")}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </Badge>
                )}
                {selectedStatus !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {STATUS_LABELS[selectedStatus]}
                    <button
                      type="button"
                      aria-label="Retirer le filtre statut"
                      onClick={() => setSelectedStatus("all")}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>
        </ScrollReveal>

        {/* Results count */}
        <ScrollReveal delay={0.2}>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {loading ? (
              "Chargement..."
            ) : (
              <>
                <span className="font-medium text-foreground">{filteredReports?.length || 0}</span>{" "}
                signalement{filteredReports?.length !== 1 ? "s" : ""} trouvé
                {filteredReports?.length !== 1 ? "s" : ""}
              </>
            )}
          </p>
          <Link to={showLayout ? "/carte" : "/municipal/zone"}>
            <Button variant="outline" size="sm" className="gap-2">
              <MapPin className="h-4 w-4" />
              Voir sur la carte
            </Button>
          </Link>
        </div>
        </ScrollReveal>

        {/* Reports Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredReports && filteredReports.length > 0 ? (
          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" staggerDelay={0.08}>
            {filteredReports.map((report) => (
              <StaggerItem key={report.id}>
                <ReportCard
                  report={report}
                  readOnly={readOnly}
                  municipalShell={municipalShell}
                />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <ScrollReveal>
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 rounded-full bg-muted p-4">
                <List className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 font-display text-xl font-semibold">Aucun signalement trouvé</h3>
              <p className="mb-6 max-w-md text-muted-foreground">
                {searchTerm || selectedCategory !== "all" || selectedStatus !== "all"
                  ? "Essayez de modifier vos critères de recherche ou de filtrage."
                  : "Soyez le premier à signaler un problème dans votre ville !"}
              </p>
              <Link to={showLayout ? "/signaler" : "/municipal/zone"}>
                <Button>{showLayout ? "Faire un signalement" : "Voir ma zone"}</Button>
              </Link>
            </div>
          </ScrollReveal>
        )}
      </div>
  );

  return showLayout ? <Layout>{content}</Layout> : content;
}
