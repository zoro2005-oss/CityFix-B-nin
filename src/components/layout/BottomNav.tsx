import { useLocation, useNavigate } from "react-router-dom";
import { Home, MapPin, Building2, List, User } from "lucide-react";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useCitizenAuth();

  const isActive = (path: string) => location.pathname === path;

  const navItemClass = (path: string) =>
    `flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors ${
      isActive(path)
        ? "text-primary bg-primary/10"
        : "text-muted-foreground hover:bg-accent/50"
    }`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur-xl md:hidden">
      <div className="flex items-center justify-between px-1 py-2 relative h-20">
        
        <div className="flex flex-1 gap-0 items-end">
          <button onClick={() => navigate("/")} className={navItemClass("/")}>
            <Home className="h-5 w-5 mb-1" />
            <span className="text-xs">Accueil</span>
          </button>
          <button onClick={() => navigate("/carte")} className={navItemClass("/carte")}>
            <MapPin className="h-5 w-5 mb-1" />
            <span className="text-xs">Carte</span>
          </button>
        </div>

        {/* Bouton central */}
        <button
          onClick={() => navigate(user ? "/dashboard" : "/signalements")}
          className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground shadow-xl hover:bg-primary/90 transition-all hover:scale-110 active:scale-95 border-4 border-background z-50"
        >
          <Building2 className="h-6 w-6" />
        </button>

        <div className="flex flex-1 gap-0 justify-end items-end">
          <button onClick={() => navigate("/signalements")} className={navItemClass("/signalements")}>
            <List className="h-5 w-5 mb-1" />
            <span className="text-xs">Signalements</span>
          </button>
          <button
            onClick={() => navigate(user ? "/dashboard" : "/connexion")}
            className={navItemClass(user ? "/dashboard" : "/connexion")}
          >
            <User className="h-5 w-5 mb-1" />
            <span className="text-xs">{user ? "Profil" : "Connexion"}</span>
          </button>
        </div>

      </div>
    </nav>
  );
}
