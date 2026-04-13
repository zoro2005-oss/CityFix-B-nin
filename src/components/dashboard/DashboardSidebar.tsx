import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  User, 
  Settings, 
  Bell, 
  HelpCircle,
  LogOut
} from "lucide-react";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { toast } from "sonner";

interface DashboardSidebarProps {
  onSignOut?: () => void;
}

export function DashboardSidebar({ onSignOut }: DashboardSidebarProps) {
  const location = useLocation();
  const { signOut } = useCitizenAuth();

  const menuItems = [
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
