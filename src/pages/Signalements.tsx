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

export default function Signalements() {
  const { reports, loading } = useReportsBackend();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | "all">("all");
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus | "all">("all");

  // Filtrer UNIQUEMENT les signalements validés (confirmed, resolved, in_progress)
  // On ne montre pas les pending/rejected au public
  const validatedReports = (reports || []).filter(r => 
    r.status === 'confirmed' || 
    r.status === 'resolved' || 
    r.status === 'in_progress'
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
  // On n'affiche pas "pending", "reported" ou "rejected" car ce sont des statuts internes
  const statusOptions = [
    { value: "all", label: "Tous les statuts" },
    { value: "confirmed", label: "Confirmé" },
    { value: "resolved", label: "Résolu" },
  ];

  return (
    <Layout>
      <div className="container py-8">
        {/* Header */}
        <ScrollReveal className="mb-8">
          <h1 className="font-display text-3xl font-bold">Liste des signalements</h1>
          <p className="mt-2 text-muted-foreground">
            Consultez tous les problèmes signalés par les citoyens
          </p>
        </ScrollReveal>

        {/* Filters */}
        <ScrollReveal delay={0.1}>
          <Card className="mb-8">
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
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <label className="mb-2 block text-sm font-medium">Catégorie</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as ReportCategory | "all")}
                  className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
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
                  className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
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
          <Link to="/carte">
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
                <ReportCard report={report} />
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
              <Link to="/signaler">
                <Button>Faire un signalement</Button>
              </Link>
            </div>
          </ScrollReveal>
        )}
      </div>
    </Layout>
  );
}
