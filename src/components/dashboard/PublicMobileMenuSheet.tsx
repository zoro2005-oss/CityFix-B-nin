import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut, Home, MapPin, List, Plus, FileText, UserRound, Settings, HelpCircle, MapPinned } from "lucide-react";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router-dom";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

export function PublicMobileMenuSheet() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isOpen, onOpenChange } = useMobileMenu();
  const { user, signOut } = useCitizenAuth();

  const publicMenu = [
    { id: "home", label: "Accueil", icon: Home, path: "/" },
    { id: "carte", label: "Carte", icon: MapPin, path: "/carte" },
    { id: "signalements", label: "Signalements", icon: List, path: "/signalements" },
    { id: "signaler", label: "Signaler", icon: Plus, path: "/signaler" },
  ];

  const dashboardMenu = [
    { id: "overview", label: "Vue d'ensemble", icon: Home },
    { id: "reports", label: "Mes Signalements", icon: FileText },
    { id: "profile", label: "Mon Profil", icon: UserRound },
    { id: "settings", label: "Paramètres", icon: Settings },
    { id: "help", label: "Aide & Support", icon: HelpCircle },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
    onOpenChange(false);
  };

  const handleDashboardNavigation = (tab: string) => {
    navigate("/dashboard", { state: { tab } });
    onOpenChange(false);
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success("Déconnexion réussie");
    onOpenChange(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-64 !bg-card/30 p-0 backdrop-blur-xl dark:!bg-[#0b0c0f]/30">
        <div className="flex h-full flex-col bg-card/30 backdrop-blur-xl dark:bg-[#0b0c0f]/30">
          {/* Logo */}
          <div className="flex items-center gap-3 border-b border-primary/20 px-5 py-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
              <MapPinned className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-lg font-bold tracking-tight">
              CityFix <span className="text-primary">Bénin</span>
            </h2>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto p-4">
            {publicMenu.map((item) => (
              <Button
                key={item.id}
                variant="ghost"
                className="w-full justify-start gap-2"
                onClick={() => handleNavigation(item.path)}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            ))}
            {user && (
              <>
                <p className="px-2 pb-2 pt-4 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">
                  Tableau de bord
                </p>
                {dashboardMenu.map((item) => {
                  const active = location.pathname === "/dashboard" && item.id === "overview";
                  return (
                    <Button
                      key={item.id}
                      variant={active ? "default" : "ghost"}
                      className="w-full justify-start gap-2"
                      onClick={() => handleDashboardNavigation(item.id)}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  );
                })}
              </>
            )}
          </nav>

          {/* User info ou login button */}
          <div className="border-t border-primary/20 p-4 space-y-3">
            {user ? (
              <>
                <div className="text-xs">
                  <p className="font-semibold">{user.full_name || user.email}</p>
                  <Badge variant="outline" className="mt-1">
                    {user.role === "municipal_admin" ? "Municipal Admin" : "Citoyen"}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-4 w-4" />
                  Déconnexion
                </Button>
              </>
            ) : (
              <Button
                className="w-full"
                onClick={() => handleNavigation("/connexion")}
              >
                Connexion
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
