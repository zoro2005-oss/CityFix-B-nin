import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { 
  LayoutDashboard, 
  ClipboardList, 
  UserCheck, 
  BarChart3,
  Users,
  Settings,
  LogOut,
  X,
  MapPin,
  ChevronDown,
  ChevronRight,
  Clock,
  CheckCircle,
  XCircle,
  Building2
} from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useState } from "react";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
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

interface Stats {
  directorRequests?: number;
  pendingRequests?: number;
  totalReports?: number;
  pendingReports?: number;
  inProgressReports?: number;
  resolvedReports?: number;
  totalUsers?: number;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  stats?: Stats | null;
}

export function Sidebar({ isOpen, onClose, stats }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useSuperAdminAuth();
  const [openMenus, setOpenMenus] = useState<{[key: string]: boolean}>({
    signalements: false,
    agences: false,
  });
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleLogout = () => {
    signOut();
    toast.success("Déconnexion réussie");
    onClose();
  };

  const toggleMenu = (menu: string) => {
    setOpenMenus(prev => ({ ...prev, [menu]: !prev[menu] }));
  };

  // Vérifier si un sous-menu est actif
  const isSignalementsActive = 
    location.pathname === "/superadmin/signalements" ||
    location.pathname.includes("/superadmin/signalements/");
  
  const isAgencesActive = 
    location.pathname === "/superadmin/agences" ||
    location.pathname.includes("/superadmin/agences/");

  const navItems = [
    {
      icon: LayoutDashboard,
      label: "Tableau de bord",
      path: "/superadmin/dashboard",
      active: location.pathname === "/superadmin/dashboard",
    },
    {
      icon: ClipboardList,
      label: "Signalements",
      path: "/superadmin/signalements",
      active: location.pathname === "/superadmin/signalements",
    },
    {
      icon: UserCheck,
      label: "Agences de service",
      path: "/superadmin/agences",
      active: location.pathname === "/superadmin/agences" || location.pathname.includes("/superadmin/agences/"),
      badge: stats?.directorRequests ?? 0,
    },
    {
      icon: Users,
      label: "Utilisateurs",
      path: "/superadmin/utilisateurs",
      active: location.pathname === "/superadmin/utilisateurs",
    },
    {
      icon: BarChart3,
      label: "Statistiques",
      path: "/superadmin/statistiques",
      active: location.pathname === "/superadmin/statistiques",
    },
    {
      icon: Settings,
      label: "Paramètres",
      path: "/superadmin/parametres",
      active: location.pathname === "/superadmin/parametres",
    },
  ];

  return (
    <>
      {/* Sheet Mobile */}
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent side="left" className="w-64 p-0 bg-card border-r border-border/70 flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-border/70">
            <div className="flex items-center justify-between">
              {/* Logo CityFix Benin */}
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary flex-shrink-0 shadow-soft">
                  <MapPin className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <span className="font-display text-xl font-bold tracking-tight text-foreground block">
                    CityFix <span className="text-primary">Bénin</span>
                  </span>
                  <span className="text-xs text-muted-foreground font-medium block mt-0.5">
                    Super Admin
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {/* Tableau de bord */}
            <button
              onClick={() => {
                navigate("/superadmin/dashboard");
                onClose();
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                location.pathname === "/superadmin/dashboard"
                  ? 'bg-accent text-primary font-semibold shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-3">
                <LayoutDashboard className={`h-5 w-5 ${location.pathname === "/superadmin/dashboard" ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="font-medium">Tableau de bord</span>
              </div>
            </button>

            {/* Signalements - Menu déroulant OPTIMISÉ */}
            <div>
              <button
                onClick={() => toggleMenu('signalements')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                  isSignalementsActive 
                    ? 'bg-accent text-primary font-semibold shadow-sm'
                    : 'text-muted-foreground hover:bg-accent hover:text-primary'
                }`}
              >
                <div className="flex items-center gap-3">
                  <ClipboardList className={`h-5 w-5 ${isSignalementsActive ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className="font-medium">Signalements</span>
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${openMenus.signalements || isSignalementsActive ? 'rotate-0' : '-rotate-90'}`} />
              </button>
              
              {/* Sous-menu avec animation fluide */}
              <div className={`overflow-hidden transition-all duration-200 ease-in-out ${
                openMenus.signalements || isSignalementsActive ? 'max-h-48 opacity-100 mt-2' : 'max-h-0 opacity-0'
              }`}>
                <div className="ml-4 space-y-1">
                  <button
                    onClick={() => {
                      navigate("/superadmin/signalements?filter=pending");
                      onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                      location.pathname === "/superadmin/signalements" && location.search === "?filter=pending"
                        ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-primary'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    En attente
                  </button>
                  <button
                    onClick={() => {
                      navigate("/superadmin/signalements?filter=validated");
                      onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                      location.pathname === "/superadmin/signalements" && location.search === "?filter=validated"
                        ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-primary'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    Validé
                  </button>
                  <button
                    onClick={() => {
                      navigate("/superadmin/signalements?filter=rejected");
                      onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                      location.pathname === "/superadmin/signalements" && location.search === "?filter=rejected"
                        ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-primary'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    Rejeté
                  </button>
                </div>
              </div>
            </div>

            {/* Agences - Menu déroulant OPTIMISÉ */}
            <div>
              <button
                onClick={() => toggleMenu('agences')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                  isAgencesActive 
                    ? 'bg-accent text-primary font-semibold shadow-sm'
                    : 'text-muted-foreground hover:bg-accent hover:text-primary'
                }`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <UserCheck className={`h-5 w-5 ${isAgencesActive ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className="font-medium">Agence</span>
                  {stats?.directorRequests !== undefined && stats.directorRequests > 0 && (
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      isAgencesActive ? 'bg-primary text-white' : 'bg-primary/10 text-primary'
                    }`}>
                      {stats.directorRequests}
                    </span>
                  )}
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${openMenus.agences || isAgencesActive ? 'rotate-0' : '-rotate-90'}`} />
              </button>
              
              {/* Sous-menu avec animation fluide */}
              <div className={`overflow-hidden transition-all duration-200 ease-in-out ${
                openMenus.agences || isAgencesActive ? 'max-h-48 opacity-100 mt-2' : 'max-h-0 opacity-0'
              }`}>
                <div className="ml-4 space-y-1">
                  <button
                    onClick={() => {
                      navigate("/superadmin/agences?filter=pending");
                      onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                      location.search === "?filter=pending"
                        ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-primary'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    En attente
                  </button>
                  <button
                    onClick={() => {
                      navigate("/superadmin/agences?filter=validated");
                      onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                      location.search === "?filter=validated"
                        ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-primary'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    Validé
                  </button>
                  <button
                    onClick={() => {
                      navigate("/superadmin/agences?filter=rejected");
                      onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                      location.search === "?filter=rejected"
                        ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-primary'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    Rejeté
                  </button>
                </div>
              </div>
            </div>

            {/* Utilisateurs */}
            <button
              onClick={() => {
                navigate("/superadmin/utilisateurs");
                onClose();
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                location.pathname === "/superadmin/utilisateurs"
                  ? 'bg-accent text-primary font-semibold shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className={`h-5 w-5 ${location.pathname === "/superadmin/utilisateurs" ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="font-medium">Utilisateurs</span>
              </div>
            </button>

            {/* Statistiques */}
            <button
              onClick={() => {
                navigate("/superadmin/statistiques");
                onClose();
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                location.pathname === "/superadmin/statistiques"
                  ? 'bg-accent text-primary font-semibold shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-3">
                <BarChart3 className={`h-5 w-5 ${location.pathname === "/superadmin/statistiques" ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="font-medium">Statistiques</span>
              </div>
            </button>

            {/* Paramètres */}
            <button
              onClick={() => {
                navigate("/superadmin/parametres");
                onClose();
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                location.pathname === "/superadmin/parametres"
                  ? 'bg-accent text-primary font-semibold shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-3">
                <Settings className={`h-5 w-5 ${location.pathname === "/superadmin/parametres" ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="font-medium">Paramètres</span>
              </div>
            </button>
          </nav>

          {/* Logout */}
          <div className="flex items-center gap-2 border-t border-border/70 p-4">
            <ThemeToggle className="h-10 w-10" />
            <Button
              onClick={() => setShowLogoutDialog(true)}
              variant="outline"
              className="w-full gap-2 rounded-full border-destructive/30 text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Déconnexion
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:fixed lg:left-0 lg:top-0 lg:h-screen lg:w-64 lg:flex-col bg-card/95 shadow-soft border-r border-border/70 z-10">
        
        {/* Header */}
        <div className="p-6 border-b border-border/70">
          <div className="flex items-center justify-between">
            {/* Logo CityFix Benin - IDENTIQUE au site principal */}
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary flex-shrink-0 shadow-soft">
                <MapPin className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <span className="font-display text-xl font-bold tracking-tight text-foreground block">
                  CityFix <span className="text-primary">Bénin</span>
                </span>
                <span className="text-xs text-muted-foreground font-medium block mt-0.5">
                  Super Admin
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="lg:hidden"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {/* Tableau de bord */}
          <button
            onClick={() => {
              navigate("/superadmin/dashboard");
              onClose();
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
              location.pathname === "/superadmin/dashboard"
                ? 'bg-accent text-primary font-semibold shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-primary'
            }`}
          >
            <div className="flex items-center gap-3">
              <LayoutDashboard className={`h-5 w-5 ${location.pathname === "/superadmin/dashboard" ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className="font-medium">Tableau de bord</span>
            </div>
          </button>

          {/* Signalements - Menu déroulant OPTIMISÉ */}
          <div>
            <button
              onClick={() => toggleMenu('signalements')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                isSignalementsActive 
                  ? 'bg-accent text-primary font-semibold shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-3">
                <ClipboardList className={`h-5 w-5 ${isSignalementsActive ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="font-medium">Signalements</span>
              </div>
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${openMenus.signalements || isSignalementsActive ? 'rotate-0' : '-rotate-90'}`} />
            </button>
            
            {/* Sous-menu avec animation fluide */}
            <div className={`overflow-hidden transition-all duration-200 ease-in-out ${
              openMenus.signalements || isSignalementsActive ? 'max-h-48 opacity-100 mt-2' : 'max-h-0 opacity-0'
            }`}>
              <div className="ml-4 space-y-1">
                <button
                  onClick={() => {
                    navigate("/superadmin/signalements?filter=pending");
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                    location.pathname === "/superadmin/signalements" && location.search === "?filter=pending"
                      ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-primary'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  En attente
                </button>
                <button
                  onClick={() => {
                    navigate("/superadmin/signalements?filter=validated");
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                    location.pathname === "/superadmin/signalements" && location.search === "?filter=validated"
                      ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-primary'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  Validé
                </button>
                <button
                  onClick={() => {
                    navigate("/superadmin/signalements?filter=rejected");
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                    location.pathname === "/superadmin/signalements" && location.search === "?filter=rejected"
                      ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-primary'
                  }`}
                >
                  <XCircle className="w-4 h-4" />
                  Rejeté
                </button>
              </div>
            </div>
          </div>

          {/* Agences - Menu déroulant OPTIMISÉ */}
          <div>
            <button
              onClick={() => toggleMenu('agences')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                isAgencesActive 
                  ? 'bg-accent text-primary font-semibold shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-3 flex-1">
                <UserCheck className={`h-5 w-5 ${isAgencesActive ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="font-medium">Agence</span>
                {stats?.directorRequests !== undefined && stats.directorRequests > 0 && (
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    isAgencesActive ? 'bg-primary text-white' : 'bg-primary/10 text-primary'
                  }`}>
                    {stats.directorRequests}
                  </span>
                )}
              </div>
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${openMenus.agences || isAgencesActive ? 'rotate-0' : '-rotate-90'}`} />
            </button>
            
            {/* Sous-menu avec animation fluide */}
            <div className={`overflow-hidden transition-all duration-200 ease-in-out ${
              openMenus.agences || isAgencesActive ? 'max-h-48 opacity-100 mt-2' : 'max-h-0 opacity-0'
            }`}>
              <div className="ml-4 space-y-1">
                <button
                  onClick={() => {
                    navigate("/superadmin/agences?filter=pending");
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                    location.search === "?filter=pending"
                      ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-primary'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  En attente
                </button>
                <button
                  onClick={() => {
                    navigate("/superadmin/agences?filter=validated");
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                    location.search === "?filter=validated"
                      ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-primary'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  Validé
                </button>
                <button
                  onClick={() => {
                    navigate("/superadmin/agences?filter=rejected");
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-colors ${
                    location.search === "?filter=rejected"
                      ? 'bg-primary/20 text-primary font-semibold border-l-2 border-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-primary'
                  }`}
                >
                  <XCircle className="w-4 h-4" />
                  Rejeté
                </button>
              </div>
            </div>
          </div>

          {/* Utilisateurs */}
          <button
            onClick={() => {
              navigate("/superadmin/utilisateurs");
              onClose();
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
              location.pathname === "/superadmin/utilisateurs"
                ? 'bg-accent text-primary font-semibold shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-primary'
            }`}
          >
            <div className="flex items-center gap-3">
              <Users className={`h-5 w-5 ${location.pathname === "/superadmin/utilisateurs" ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className="font-medium">Utilisateurs</span>
            </div>
          </button>

          {/* Statistiques */}
          <button
            onClick={() => {
              navigate("/superadmin/statistiques");
              onClose();
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
              location.pathname === "/superadmin/statistiques"
                ? 'bg-accent text-primary font-semibold shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-primary'
            }`}
          >
            <div className="flex items-center gap-3">
              <BarChart3 className={`h-5 w-5 ${location.pathname === "/superadmin/statistiques" ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className="font-medium">Statistiques</span>
            </div>
          </button>

          {/* Paramètres */}
          <button
            onClick={() => {
              navigate("/superadmin/parametres");
              onClose();
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
              location.pathname === "/superadmin/parametres"
                ? 'bg-accent text-primary font-semibold shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-primary'
            }`}
          >
            <div className="flex items-center gap-3">
              <Settings className={`h-5 w-5 ${location.pathname === "/superadmin/parametres" ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className="font-medium">Paramètres</span>
            </div>
          </button>
        </nav>

        {/* Logout */}
        <div className="flex items-center gap-2 border-t border-border/70 p-4">
          <ThemeToggle className="h-10 w-10" />
          <Button
            onClick={() => setShowLogoutDialog(true)}
            variant="outline"
            className="w-full gap-2 rounded-full border-destructive/30 text-destructive hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Déconnexion
          </Button>
        </div>
      </aside>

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
            <AlertDialogAction
              onClick={() => {
                handleLogout();
                setShowLogoutDialog(false);
              }}
            >
              Se déconnecter
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
