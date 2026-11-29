import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Building2, FileText, HelpCircle, LayoutDashboard, List, LogOut,
  MapPin, MapPinned, Menu, Search, Settings, UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Sidebar } from "@/components/layout/Sidebar";
import { MunicipalMobileMenuSheet } from "@/components/dashboard/MunicipalMobileMenuSheet";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";
import { cn } from "@/lib/utils";

interface MunicipalLayoutProps {
  children: React.ReactNode;
}

export function MunicipalLayout({ children }: MunicipalLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { municipal, signOut } = useMunicipalAuth();
  const { onOpenChange } = useMobileMenu();
  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get("q") ?? "");

  useEffect(() => {
    setSearch(new URLSearchParams(location.search).get("q") ?? "");
  }, [location.search]);

  const menu = [
    { id: "overview", section: "Espace municipal", label: "Vue d'ensemble", icon: LayoutDashboard, to: "/municipal/dashboard" },
    { id: "zone", section: "Espace municipal", label: "Ma zone", icon: MapPinned, to: "/municipal/zone" },
    { id: "reports", section: "Espace municipal", label: "Signalements", icon: FileText, to: "/municipal/signalements" },
    { id: "list", section: "Mon espace", label: "Liste des signalements", icon: List, to: "/municipal/liste-signalements" },
    { id: "profile", section: "Mon espace", label: "Mon profil", icon: UserRound, to: "/municipal/profil" },
    { id: "settings", section: "Mon espace", label: "Paramètres", icon: Settings, to: "/municipal/parametres" },
    { id: "help", section: "Mon espace", label: "Aide & support", icon: HelpCircle, to: "/municipal/aide" },
  ] as const;

  const active = menu.find((item) => location.pathname === item.to)?.id
    ?? (location.pathname.startsWith("/municipal/signalements/") ? "reports" : "overview");

  const initials = (municipal?.full_name || municipal?.email || "?")
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/municipal/signalements?q=${encodeURIComponent(query)}` : "/municipal/signalements");
  };

  return (
    <div className="min-h-screen">
      <Sidebar
        homeTo="/municipal/dashboard"
        items={menu.map((item) => ({
          id: item.id,
          label: item.label,
          icon: item.icon,
          section: item.section,
          active: active === item.id,
          onClick: () => navigate(item.to),
        }))}
        footer={
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card/70 p-2 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold">{municipal?.full_name || "Admin municipal"}</p>
                <p className="truncate text-[10px] text-muted-foreground">{municipal?.email}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={signOut}
              className="w-full justify-start gap-2 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Se déconnecter
            </Button>
          </div>
        }
      />

      <div className="flex min-h-screen flex-col sidebar:pl-[250px]">
        <header className={cn(
          "sticky top-3 z-40 mx-2 rounded-full border border-border/60 bg-card/70 py-1.5 text-foreground shadow-[0_10px_32px_rgba(0,0,0,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#0b0c0f]/90 dark:text-white dark:shadow-[0_10px_32px_rgba(0,0,0,0.22)] md:mx-4",
        )}>
          <div className="mx-auto flex h-12 w-full items-center gap-2 px-3 sm:px-4 lg:gap-3 lg:px-5">
            <Link to="/municipal/dashboard" className="flex shrink-0 items-center gap-2" aria-label="CityFix Bénin, espace municipal">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_4px_16px_rgba(255,104,55,0.28)]">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="hidden whitespace-nowrap text-xs font-bold sm:block">CityFix <span className="text-primary">Bénin</span></span>
            </Link>

            <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex" aria-label="Navigation municipale">
              {menu.slice(0, 3).map((item) => {
                const isCurrent = active === item.id;
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    aria-current={isCurrent ? "page" : undefined}
                    className={cn(
                      "whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors",
                      isCurrent ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-primary dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white",
                    )}
                  >
                    {item.id === "overview" ? "Vue d'ensemble" : item.label}
                  </Link>
                );
              })}
            </nav>

            <form onSubmit={handleSearch} role="search" className="relative min-w-0 flex-1 xl:max-w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-slate-400" aria-hidden="true" />
              <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher..."
                aria-label="Rechercher un signalement"
                className="h-9 rounded-full border-border/60 bg-background/70 pl-9 text-xs shadow-none focus-visible:ring-primary dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500"
              />
            </form>

            <ThemeToggle className="h-8 w-8 shrink-0 border border-border/60 dark:border-white/20 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white" />

            <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:ml-0 sm:gap-2">
              <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card/70 py-1 pl-1 pr-2 dark:border-white/10 dark:bg-white/[0.06] sm:pr-3">
                <Avatar className="h-7 w-7">
                  {municipal?.avatar_url ? <AvatarImage src={municipal.avatar_url} alt={municipal.full_name || "Avatar"} /> : null}
                  <AvatarFallback className="bg-primary/15 text-[11px] font-bold text-primary">
                    {initials || <UserRound className="h-3.5 w-3.5" />}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden min-w-0 sm:block">
                  <p className="max-w-32 truncate text-xs font-semibold">{municipal?.full_name || "Admin municipal"}</p>
                  <p className="flex items-center gap-1 text-[10px] text-muted-foreground dark:text-slate-400">
                    <Building2 className="h-3 w-3" aria-hidden="true" />
                    Admin municipal{municipal?.city ? ` · ${municipal.city}` : ""}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onOpenChange(true)}
                className="h-9 w-9 rounded-full border border-border/60 bg-background/70 text-foreground hover:bg-accent dark:border-white/15 dark:bg-transparent dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white sidebar:hidden"
                aria-label="Ouvrir le menu"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-12 pt-8 md:px-6 lg:px-8 sidebar:pb-12">
          {children}
        </main>
      </div>

      <MunicipalMobileMenuSheet
        items={menu.map((item) => ({ label: item.label, icon: item.icon, to: item.to, section: item.section, active: active === item.id }))}
        municipal={municipal}
        city={municipal?.city}
        onSignOut={signOut}
      />
    </div>
  );
}
