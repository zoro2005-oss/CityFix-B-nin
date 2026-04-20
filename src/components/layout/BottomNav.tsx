import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Home, MapPin, Plus, List, User } from "lucide-react";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

export function BottomNav() {
  const location = useLocation();
  const { user } = useCitizenAuth();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-5 items-center">
        {/* Accueil */}
        <Link to="/" className="flex flex-col items-center justify-center py-2">
          <Button
            variant={location.pathname === "/" ? "default" : "ghost"}
            size="sm"
            className="h-auto w-full flex-col gap-1 rounded-none bg-transparent p-2"
          >
            <Home className="h-5 w-5" />
            <span className="text-xs">Accueil</span>
          </Button>
        </Link>

        {/* Carte */}
        <Link to="/carte" className="flex flex-col items-center justify-center py-2">
          <Button
            variant={location.pathname === "/carte" ? "default" : "ghost"}
            size="sm"
            className="h-auto w-full flex-col gap-1 rounded-none bg-transparent p-2"
          >
            <MapPin className="h-5 w-5" />
            <span className="text-xs">Carte</span>
          </Button>
        </Link>

        {/* Signaler - Plus gros bouton au centre (caché pour municipal_admin) */}
        {user?.role !== "municipal_admin" && (
          <Link to="/signaler" className="flex flex-col items-center justify-center py-2">
            <div className="relative -top-4">
              <Button
                variant={location.pathname === "/signaler" ? "default" : "default"}
                size="lg"
                className="h-14 w-14 rounded-full shadow-lg"
              >
                <Plus className="h-7 w-7" />
              </Button>
            </div>
          </Link>
        )}

        {/* Signalements */}
        <Link to="/signalements" className="flex flex-col items-center justify-center py-2">
          <Button
            variant={location.pathname === "/signalements" ? "default" : "ghost"}
            size="sm"
            className="h-auto w-full flex-col gap-1 rounded-none bg-transparent p-2"
          >
            <List className="h-5 w-5" />
            <span className="text-xs">Signalements</span>
          </Button>
        </Link>

        {/* Connexion / Profil */}
        <Link to={user ? "/dashboard" : "/connexion"} className="flex flex-col items-center justify-center py-2">
          <Button
            variant={location.pathname === "/dashboard" || location.pathname === "/connexion" ? "default" : "ghost"}
            size="sm"
            className="h-auto w-full flex-col gap-1 rounded-none bg-transparent p-2"
          >
            <User className="h-5 w-5" />
            <span className="text-xs">{user ? "Profil" : "Connexion"}</span>
          </Button>
        </Link>
      </div>
    </nav>
  );
}
