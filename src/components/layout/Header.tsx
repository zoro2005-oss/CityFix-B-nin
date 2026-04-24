import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Plus, User, BarChart3, Menu, List, LogOut } from "lucide-react";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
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
  const navigate = useNavigate();
  const { user, role, signOut } = useCitizenAuth();
  const { onOpenChange } = useMobileMenu();

  // DEBUG: Check user role
  console.log('🔍 HEADER - User:', user);
  console.log('🔍 HEADER - User Role from hook:', role);
  console.log('🔍 HEADER - User.role property:', user?.role);
  console.log('🔍 HEADER - Is Municipal Admin (checking role):', role === 'municipal_admin' || user?.role === 'municipal_admin');

  const navLinks = user ? [...publicNavLinks, ...privateNavLinks] : publicNavLinks;
  
  // Filter out "Signaler" link for municipal_admin - check BOTH role sources
  const isMunicipalAdmin = role === 'municipal_admin' || user?.role === 'municipal_admin';
  console.log('🔍 HEADER - isMunicipalAdmin (final):', isMunicipalAdmin);
  console.log('🔍 HEADER - navLinks before filter:', navLinks);

  const filteredNavLinks = isMunicipalAdmin
    ? navLinks.filter(link => link.to !== "/signaler")
    : navLinks;
  
  console.log('🔍 HEADER - filteredNavLinks:', filteredNavLinks);
  console.log('🔍 HEADER - Will show Signaler button:', !isMunicipalAdmin);

  const handleSignOut = async () => {
    await signOut();
    toast.success("Déconnexion réussie");
  };

  const getRoleBadge = (role?: string) => {
    if (!role) return null;
    
    if (role === "municipal_admin") {
      return (
        <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">
          <span>🏛️ MUNICIPAL ADMIN</span>
        </div>
      );
    }
    
    if (role === "citizen") {
      return (
        <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-green-400 to-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">
          <span>👥 CITOYEN</span>
        </div>
      );
    }
    
    if (role === "super_admin") {
      return (
        <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-red-500 to-pink-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md animate-pulse">
          <span>🛡️ SUPER ADMIN</span>
        </div>
      );
    }
    
    return null;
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
          {filteredNavLinks.map((link) => (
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
            <>
              <div className="flex items-center gap-3 border-r pr-4 bg-gradient-to-r from-gray-50 to-blue-50 px-4 py-2 rounded-lg shadow-sm">
                <div className="flex flex-col items-end">
                  <p className="text-sm font-bold text-gray-900">
                    {user.full_name || user.email}
                  </p>
                  {getRoleBadge(user.role)}
                </div>
              </div>
              <Button variant="outline" size="sm" className="gap-2" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
                Déconnexion
              </Button>
            </>
          ) : (
            <>
              <Link to="/connexion">
                <Button variant="outline" size="sm" className="gap-2">
                  <User className="h-4 w-4" />
                  Connexion
                </Button>
              </Link>
              {!isMunicipalAdmin && (
                <button onClick={() => navigate("/signaler")}>
                  <Button size="sm" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Signaler
                  </Button>
                </button>
              )}
            </>
          )}
        </div>

        {/* Mobile - Bouton menu hamburger si connecté */}
        <div className="flex items-center gap-2 lg:hidden">
          {user && (
            <>
              <div className="text-right hidden sm:block bg-gradient-to-r from-gray-50 to-blue-50 px-3 py-1.5 rounded-lg shadow-sm">
                <p className="text-xs font-bold text-gray-900">
                  {user.full_name || user.email}
                </p>
                {getRoleBadge(user.role)}
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2" 
                onClick={() => onOpenChange(true)}
              >
                <Menu className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>


      </div>
    </header>
  );
}
