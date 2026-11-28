import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  User, 
  Settings, 
  Bell, 
  HelpCircle,
  LogOut,
  LayoutDashboard,
  MapPin,
  Briefcase,
  BadgeCheck
} from "lucide-react";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { CATEGORY_LABELS, ReportCategory } from "@/types/report";
import { toast } from "sonner";

interface DashboardSidebarProps {
  onSignOut?: () => void;
}

export function DashboardSidebar({ onSignOut }: DashboardSidebarProps) {
  const location = useLocation();
  const { signOut, user } = useCitizenAuth();

  // Menu adapté selon le rôle
  const menuItems = user?.role === 'municipal_admin' 
    ? [
        { to: "/dashboard", label: "Vue d'ensemble", icon: LayoutDashboard },
        { to: "/dashboard/signalements-zone", label: "Signalements", icon: FileText },
        { to: "/dashboard/profil", label: "Mon Profil", icon: User },
        { to: "/dashboard/parametres", label: "Paramètres", icon: Settings },
      ]
    : [
        { to: "/dashboard", label: "Vue d'ensemble", icon: FileText },
        { to: "/dashboard/mes-signalements", label: "Mes signalements", icon: FileText },
        { to: "/dashboard/profil", label: "Profil", icon: User },
        { to: "/dashboard/parametres", label: "Paramètres", icon: Settings },
        { to: "/dashboard/notifications", label: "Notifications", icon: Bell },
        { to: "/dashboard/aide", label: "Aide", icon: HelpCircle },
      ];

  const handleSignOut = async () => {
    await signOut();
    toast.success("Déconnexion réussie");
    onSignOut?.();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="border-b border-primary/20 px-6 py-4">
        <h2 className="font-display text-lg font-bold">Dashboard</h2>
      </div>

      {/* Admin Municipal Info Section */}
      {user?.role === 'municipal_admin' && (
        <div className="px-6 py-4 border-b border-primary/20 space-y-3">
          {/* Zone */}
          {user.city && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                <MapPin className="h-3 w-3" />
                Zone
              </p>
              <Badge className="w-full justify-center bg-blue-100 text-blue-700 border border-blue-200 hover:bg-blue-100">
                {user.city}
              </Badge>
            </div>
          )}

          {/* Catégorie */}
          {user.category && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                <Briefcase className="h-3 w-3" />
                Catégorie
              </p>
              <Badge className="w-full justify-center bg-purple-100 text-purple-700 border border-purple-200 hover:bg-purple-100">
                {CATEGORY_LABELS[user.category as ReportCategory] || user.category}
              </Badge>
            </div>
          )}

          {/* Statut */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-2">
              <BadgeCheck className="h-3 w-3" />
              Statut
            </p>
            <Badge className="w-full justify-center bg-green-100 text-green-700 border border-green-200 hover:bg-green-100">
              Admin Municipal
            </Badge>
          </div>
        </div>
      )}

      {/* Menu items */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <Link key={item.to} to={item.to}>
              <Button
                variant={isActive ? "default" : "ghost"}
                className="w-full justify-start gap-3"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* Déconnexion */}
      <div className="border-t border-primary/20 p-3">
        <Button
          variant="outline"
          className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </Button>
      </div>
    </div>
  );
}
