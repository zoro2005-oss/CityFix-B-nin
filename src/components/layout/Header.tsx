import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MapPin, Plus, User, BarChart3, LogOut, List } from "lucide-react";
import { useAuth } from "@/hooks/useAuthBackend";
import { toast } from "sonner";

const publicNavLinks = [
  { to: "/", label: "Accueil" },
  { to: "/carte", label: "Carte", icon: MapPin },
  { to: "/signalements", label: "Signalements", icon: List },
];

const privateNavLinks = [
  { to: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { to: "/signaler", label: "Signaler", icon: Plus },
];

export function Header() {
  const location = useLocation();
  const { user, signOut } = useAuth();

  const navLinks = user ? [...publicNavLinks, ...privateNavLinks] : publicNavLinks;

  const handleSignOut = async () => {
    await signOut();
    toast.success("Déconnexion réussie");
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <MapPin className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">
            CityFix <span className="text-primary">Bénin</span>
          </span>
        </Link>

        {/* Navigation desktop - cachée sur mobile */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link key={link.to} to={link.to}>
              <Button
                variant={location.pathname === link.to ? "default" : "ghost"}
                size="sm"
                className="gap-2"
              >
                {link.icon && <link.icon className="h-4 w-4" />}
                {link.label}
              </Button>
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <Button variant="outline" size="sm" className="gap-2" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              Déconnexion
            </Button>
          ) : (
            <>
              <Link to="/connexion">
                <Button variant="outline" size="sm" className="gap-2">
                  <User className="h-4 w-4" />
                  Connexion
                </Button>
              </Link>
              <Link to="/signaler">
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Signaler
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile - Juste le bouton de déconnexion si connecté */}
        <div className="flex items-center gap-2 lg:hidden">
          {user && (
            <Button variant="outline" size="sm" className="gap-2" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>


      </div>
    </header>
  );
}
