import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { MapView } from "@/components/map/MapView";
import { ReportCard } from "@/components/reports/ReportCard";
import { CITIES } from "@/data/mockReports";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { CATEGORY_LABELS, CATEGORY_ICONS, ReportCategory, ReportStatus, STATUS_LABELS } from "@/types/report";
import { Filter, List, MapIcon, Loader2, Search } from "lucide-react";

export default function Carte() {
  const [view, setView] = useState<"map" | "list">("map");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("date_desc");
  const { reports, loading } = useReportsBackend();

  const filtered = reports
    .filter((r) => {
      if (categoryFilter !== "all" && r.category !== categoryFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (cityFilter !== "all" && r.city !== cityFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          r.title.toLowerCase().includes(query) ||
          r.description.toLowerCase().includes(query) ||
          r.address.toLowerCase().includes(query) ||
          r.city.toLowerCase().includes(query)
        );
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "votes_desc":
          return b.votes - a.votes;
        case "votes_asc":
          return a.votes - b.votes;
        case "date_desc":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "date_asc":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        default:
          return 0;
      }
    });

  return (
    <Layout>
      <div className="container py-6">
        <ScrollReveal className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold">Carte des signalements</h1>
            <p className="text-sm text-muted-foreground">{filtered.length} problèmes trouvés</p>
          </div>
          <div className="flex gap-2">
            <Button variant={view === "map" ? "default" : "outline"} size="sm" onClick={() => setView("map")} className="gap-1">
              <MapIcon className="h-4 w-4" /> Carte
            </Button>
            <Button variant={view === "list" ? "default" : "outline"} size="sm" onClick={() => setView("list")} className="gap-1">
              <List className="h-4 w-4" /> Liste
            </Button>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Rechercher par mot-clé..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Trier par" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date_desc">Plus récent</SelectItem>
              <SelectItem value="date_asc">Plus ancien</SelectItem>
              <SelectItem value="votes_desc">Plus de votes</SelectItem>
              <SelectItem value="votes_asc">Moins de votes</SelectItem>
            </SelectContent>
          </Select>
        </div>
        </ScrollReveal>

        <ScrollReveal delay={0.15}>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="Catégorie" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes catégories</SelectItem>
                {(Object.entries(CATEGORY_LABELS) as [ReportCategory, string][]).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{CATEGORY_ICONS[k]} {v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Statut" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous statuts</SelectItem>
                {(Object.entries(STATUS_LABELS) as [ReportStatus, string][]).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Ville" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes villes</SelectItem>
                {CITIES.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
        </ScrollReveal>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : view === "map" ? (
          <ScrollReveal delay={0.2}>
            <MapView reports={filtered} height="600px" />
          </ScrollReveal>
        ) : (
          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" staggerDelay={0.08}>
            {filtered.map((r) => (
              <StaggerItem key={r.id}>
                <ReportCard report={r} />
              </StaggerItem>
            ))}
            {filtered.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground py-12">Aucun signalement trouvé</p>
            )}
          </StaggerContainer>
        )}
      </div>
    </Layout>
  );
}
