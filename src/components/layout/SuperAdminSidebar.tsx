import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  ChevronRight,
  ClipboardList,
  Clock3,
  Database,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Settings,
  ShieldCheck,
  UserCheck,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Sidebar, type SidebarNavItem } from "@/components/layout/Sidebar";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface SuperAdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  stats?: {
    directorRequests?: number;
  } | null;
}

interface NavConfig {
  id: string;
  section: string;
  label: string;
  icon: LucideIcon;
  to: string;
  paths?: string[];
  query?: string;
}

const navigation: NavConfig[] = [
  { id: "dashboard", section: "Pilotage", label: "Tableau de bord", icon: LayoutDashboard, to: "/superadmin/dashboard" },
  { id: "signalements", section: "Pilotage", label: "Signalements", icon: ClipboardList, to: "/superadmin/signalements" },
  { id: "agences", section: "Pilotage", label: "Agences de service", icon: UserCheck, to: "/superadmin/agences", paths: ["/superadmin/directeurs"] },
  { id: "statistiques", section: "Pilotage", label: "Statistiques", icon: BarChart3, to: "/superadmin/statistiques" },
  { id: "utilisateurs", section: "Comptes", label: "Utilisateurs", icon: Users, to: "/superadmin/utilisateurs" },
  { id: "citoyens", section: "Comptes", label: "Citoyens", icon: UserRound, to: "/superadmin/citoyens" },
  { id: "municipal-admins", section: "Comptes", label: "Admins municipaux", icon: ShieldCheck, to: "/superadmin/municipal-admins" },
  { id: "parametres", section: "Outils", label: "Paramètres", icon: Settings, to: "/superadmin/parametres" },
  { id: "database", section: "Outils", label: "Base de données", icon: Database, to: "/superadmin/database" },
];

const quickFilters: NavConfig[] = [
  { id: "filter-pending", section: "Filtres rapides", label: "Signalements en attente", icon: Clock3, to: "/superadmin/signalements", query: "pending" },
  { id: "filter-confirmed", section: "Filtres rapides", label: "Signalements confirmés", icon: FileCheck2, to: "/superadmin/signalements", query: "confirmed" },
];

export function SuperAdminSidebar({ isOpen, onClose, stats }: SuperAdminSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { admin, signOut } = useSuperAdminAuth();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const isActive = (item: NavConfig) => {
    if (item.query) {
      return location.pathname === item.to && new URLSearchParams(location.search).get("filter") === item.query;
    }
    return [item.to, ...(item.paths ?? [])].some(
      (path) => location.pathname === path || location.pathname.startsWith(`${path}/`),
    );
  };

  const goTo = (item: NavConfig) => {
    navigate(item.query ? `${item.to}?filter=${item.query}` : item.to);
    onClose();
  };

  const allItems = [...navigation, ...quickFilters];
  const desktopItems: SidebarNavItem[] = allItems.map((item) => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
    section: item.section,
    to: item.to,
    active: isActive(item),
    onClick: item.query ? () => goTo(item) : undefined,
    state: item.query ? { tab: item.query } : undefined,
  }));

  const initials = (admin?.full_name || admin?.email || "?")
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const handleLogout = () => {
    signOut();
    toast.success("Déconnexion réussie");
    onClose();
  };

  const footer = (
    <div className="space-y-2">
      <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card/70 p-2 dark:border-white/10 dark:bg-white/[0.04]">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
          {initials || <ShieldCheck className="h-4 w-4" aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold">{admin?.full_name || "Super administrateur"}</p>
          <p className="truncate text-[10px] text-muted-foreground">{admin?.email || "Administration centrale"}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle className="h-9 w-9 rounded-full border border-border/60 dark:border-white/20 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white" />
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowLogoutDialog(true)}
          className="h-9 flex-1 justify-start gap-2 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Se déconnecter
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <Sidebar homeTo="/superadmin/dashboard" items={desktopItems} footer={footer} />

      <Sheet
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <SheetContent
          side="left"
          className="w-[min(88vw,320px)] !bg-card/30 p-0 backdrop-blur-xl dark:!bg-[#0b0c0f]/30"
        >
          <div className="flex h-full flex-col bg-card/30 backdrop-blur-xl dark:bg-[#0b0c0f]/30">
            <SheetHeader className="flex flex-row items-center justify-between space-y-0 border-b border-primary/20 px-5 py-4 text-left">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
                  <MapPinned className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <SheetTitle className="font-display text-base font-bold tracking-tight">
                    CityFix <span className="text-primary">Bénin</span>
                  </SheetTitle>
                  <SheetDescription>Super administration</SheetDescription>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fermer le menu">
                <X className="h-5 w-5" aria-hidden="true" />
              </Button>
            </SheetHeader>

            <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label="Navigation super administrateur mobile">
              {allItems.map((item, index) => {
                const Icon = item.icon;
                const showSection = Boolean(item.section && item.section !== allItems[index - 1]?.section);
                const active = isActive(item);
                return (
                  <div key={item.id}>
                    {showSection && (
                      <p className="px-2 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        {item.section}
                      </p>
                    )}
                    <Button
                      type="button"
                      variant={active ? "default" : "ghost"}
                      className="w-full justify-start gap-2 rounded-full"
                      onClick={() => goTo(item)}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.id === "agences" && stats?.directorRequests ? (
                        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", active ? "bg-primary-foreground/20" : "bg-primary/10 text-primary")}>
                          {stats.directorRequests}
                        </span>
                      ) : null}
                      <ChevronRight className="h-4 w-4 opacity-60" aria-hidden="true" />
                    </Button>
                  </div>
                );
              })}
            </nav>

            <div className="space-y-3 border-t border-primary/20 p-4">
              <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card/70 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{admin?.full_name || "Super administrateur"}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{admin?.email || "Administration centrale"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle className="h-10 w-10 rounded-full border border-border/60 dark:border-white/20 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white" />
                <Button
                  variant="outline"
                  className="flex-1 justify-start gap-2 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Se déconnecter
                </Button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la déconnexion</AlertDialogTitle>
            <AlertDialogDescription>
              Voulez-vous vraiment vous déconnecter de l'espace super admin ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout}>Se déconnecter</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
