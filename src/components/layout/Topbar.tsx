import { FormEvent, useEffect, useState } from "react";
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

const publicNavLinks = [
  { to: "/", label: "Accueil" },
  { to: "/carte", label: "Carte" },
  { to: "/signalements", label: "Signalements" },
];

const privateNavLinks = [
  { to: "/dashboard", label: "Tableau de bord" },
  { to: "/signaler", label: "Signaler" },
];

export function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, role, signOut } = useCitizenAuth();
  const { onOpenChange } = useMobileMenu();
  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get("q") ?? "");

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
    <header className="sticky top-0 z-40 border-b border-border/70 bg-card/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center gap-3 px-4 md:px-6">
        <Link to="/" className="flex items-center gap-2" aria-label="CityFix Bénin, accueil">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="hidden text-sm font-bold sm:block">CityFix <span className="text-primary">Bénin</span></span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-1 md:flex" aria-label="Navigation rapide">
          {filteredNavLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                "rounded-full px-3 py-2 text-sm font-medium transition-colors",
                location.pathname === link.to ? "bg-accent text-primary" : "text-muted-foreground hover:text-primary",
              )}
            >
              {link.label}
            </Link>
          ))}
          <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
          <ThemeToggle className="h-9 w-9" />
        </nav>

        <form onSubmit={handleSearch} role="search" className="relative min-w-0 flex-1 md:w-56 md:flex-none">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un signalement, une ville..."
            aria-label="Rechercher un signalement"
            className="h-11 rounded-full border-border/70 bg-background/80 pl-10 shadow-sm"
          />
        </form>

        {user ? (
          <div className="flex shrink-0 items-center gap-2 rounded-full border border-border/70 bg-card/80 py-1 pl-1 pr-2 shadow-sm">
            <Avatar className="h-8 w-8">
              {user.avatar_url ? <AvatarImage src={user.avatar_url} alt={user.full_name || "Avatar"} /> : null}
              <AvatarFallback className="bg-accent text-xs font-bold text-primary">{initials || <UserRound className="h-4 w-4" />}</AvatarFallback>
            </Avatar>
            <div className="hidden min-w-0 md:block">
              <p className="max-w-32 truncate text-xs font-semibold">{user.full_name || user.email}</p>
              <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <RoleIcon className="h-3 w-3" aria-hidden="true" />
                {roleLabel}
              </p>
            </div>
          </div>
        ) : (
          <Button asChild size="sm" className="shrink-0 rounded-full px-4">
            <Link to="/connexion">Connexion</Link>
          </Button>
        )}

        {user && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleSignOut}
            className="hidden h-10 w-10 rounded-full text-muted-foreground hover:text-destructive md:flex"
            aria-label="Se déconnecter"
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </Button>
        )}

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle className="h-9 w-9" />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => onOpenChange(true)}
            className="h-10 w-10 rounded-full"
            aria-label="Ouvrir le menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </header>
  );
}
