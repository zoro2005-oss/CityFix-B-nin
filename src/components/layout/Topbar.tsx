import { FormEvent, useEffect, useId, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Building2, LogOut, MapPin, Menu, Search, ShieldCheck, UserRound, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { motion } from "framer-motion";

const publicNavLinks = [
  { to: "/", label: "Accueil" },
  { to: "/carte", label: "Carte" },
  { to: "/signalements", label: "Signalements" },
];

const privateNavLinks = [
  { to: "/dashboard", label: "Tableau de bord" },
  { to: "/signaler", label: "Signaler" },
];

export function Topbar({ withSidebar = false }: { withSidebar?: boolean }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, role, signOut } = useCitizenAuth();
  const { onOpenChange } = useMobileMenu();
  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get("q") ?? "");
  const activeLayoutId = useId();

  useEffect(() => {
    setSearch(new URLSearchParams(location.search).get("q") ?? "");
  }, [location.search]);

  const isMunicipalAdmin = role === "municipal_admin" || user?.role === "municipal_admin";
  const navLinks = user ? [...publicNavLinks, ...privateNavLinks] : publicNavLinks;
  const filteredNavLinks = isMunicipalAdmin ? navLinks.filter((link) => link.to !== "/signaler") : navLinks;

  const handleSignOut = () => {
    signOut();
    toast.success("Déconnexion réussie");
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/signalements?q=${encodeURIComponent(query)}` : "/signalements");
  };

  const roleLabel = isMunicipalAdmin
    ? "Admin municipal"
    : role === "super_admin" || user?.role === "super_admin"
    ? "Super administrateur"
    : user
    ? "Citoyen"
    : "Visiteur";
  const RoleIcon = isMunicipalAdmin ? Building2 : role === "super_admin" || user?.role === "super_admin" ? ShieldCheck : Users;
  const initials = (user?.full_name || user?.email || "?")
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <header className={cn("sticky top-3 z-40 mx-3 rounded-full border border-border/60 bg-card/70 py-1.5 text-foreground shadow-[0_10px_32px_rgba(0,0,0,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#0b0c0f]/70 dark:text-white dark:shadow-[0_10px_32px_rgba(0,0,0,0.22)] md:mx-6", withSidebar && "sidebar:ml-[250px]")}>
      <div className="mx-auto flex h-12 w-full max-w-[1400px] items-center gap-2.5 px-4 sm:px-6 lg:gap-5 lg:px-8">
        <Link to="/" className="flex items-center gap-2" aria-label="CityFix Bénin, accueil">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_4px_16px_rgba(255,104,55,0.28)]">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden whitespace-nowrap text-[13px] font-bold text-foreground dark:text-white sm:block">CityFix <span className="text-primary">Bénin</span></span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-0.5 lg:flex" aria-label="Navigation rapide">
          {filteredNavLinks.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-primary dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={activeLayoutId}
                    className="absolute inset-0 rounded-full bg-primary/10"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
          <span className="mx-1.5 h-4 w-px bg-border dark:bg-white/15" aria-hidden="true" />
        </nav>

        <form onSubmit={handleSearch} role="search" className="relative min-w-0 flex-1 lg:w-44 lg:flex-none xl:w-56">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground dark:text-slate-400" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher..."
            aria-label="Rechercher un signalement"
            className="h-8 rounded-full border-border/60 bg-background/70 pl-8 text-xs text-foreground placeholder:text-muted-foreground shadow-none focus-visible:ring-primary dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500"
          />
        </form>

        <div className="hidden lg:block">
          <ThemeToggle className="h-8 w-8 border border-border/60 dark:border-white/20 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white" />
        </div>

        {user ? (
          <div className="flex shrink-0 items-center gap-2 rounded-full border border-border/60 bg-card/70 py-1 pl-1 pr-2 dark:border-white/10 dark:bg-white/[0.06]">
            <Avatar className="h-7 w-7">
              {user.avatar_url ? <AvatarImage src={user.avatar_url} alt={user.full_name || "Avatar"} /> : null}
              <AvatarFallback className="bg-primary/15 text-[11px] font-bold text-primary">{initials || <UserRound className="h-3.5 w-3.5" />}</AvatarFallback>
            </Avatar>
            <div className="hidden min-w-0 md:block">
              <p className="max-w-28 truncate text-xs font-semibold">{user.full_name || user.email}</p>
              <p className="flex items-center gap-1 text-[10px] text-muted-foreground dark:text-slate-400">
                <RoleIcon className="h-3 w-3" aria-hidden="true" />
                {roleLabel}
              </p>
            </div>
          </div>
        ) : (
          <Button asChild size="sm" className="h-8 shrink-0 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
            <Link to="/connexion">Connexion</Link>
          </Button>
        )}

        {user && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleSignOut}
            className="hidden h-8 w-8 rounded-full text-muted-foreground hover:bg-accent hover:text-destructive dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white md:flex"
            aria-label="Se déconnecter"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}

        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle className="h-8 w-8 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(true)}
            className="h-8 w-8 rounded-full border border-border/60 bg-background/70 text-foreground hover:bg-accent dark:border-white/15 dark:bg-transparent dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Ouvrir le menu"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </header>
  );
}
