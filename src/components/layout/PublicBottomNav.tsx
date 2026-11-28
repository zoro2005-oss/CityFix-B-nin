import { useLocation, useNavigate } from "react-router-dom";
import { Home, MapPin, Plus, List, User } from "lucide-react";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

export function PublicBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useCitizenAuth();

  const isActive = (path: string) => location.pathname === path;

  const item = (path: string, icon: React.ReactNode, label: string) => (
    <button
      onClick={() => navigate(path)}
      className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors flex-1 ${
        isActive(path)
          ? "text-primary bg-primary/10"
          : "text-muted-foreground hover:bg-accent/50"
      }`}
    >
      {icon}
      <span className="text-xs mt-1">{label}</span>
    </button>
  );

  const handleSignaler = () => {
    if (user) {
      navigate("/signaler");
    } else {
      navigate("/connexion", { state: { redirectTo: "/signaler" } });
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur-xl md:hidden">
      <div className="flex items-center justify-around px-2 h-16">
        {item("/", <Home className="h-5 w-5" />, "Accueil")}
        {item("/carte", <MapPin className="h-5 w-5" />, "Carte")}

        {/* Bouton central Signaler */}
        <button
          onClick={handleSignaler}
          className="flex flex-col items-center justify-center w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-xl hover:bg-primary/90 transition-all hover:scale-110 active:scale-95 border-4 border-background"
        >
          <Plus className="h-6 w-6" />
          <span className="text-[10px] mt-0.5">Signaler</span>
        </button>

        {item("/signalements", <List className="h-5 w-5" />, "Signalements")}
        {item(
          user ? "/dashboard" : "/connexion",
          <User className="h-5 w-5" />,
          user ? "Profil" : "Connexion"
        )}
      </div>
    </nav>
  );
}
