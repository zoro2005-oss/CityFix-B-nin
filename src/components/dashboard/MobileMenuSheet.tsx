import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import type { DashboardTab } from "@/pages/Dashboard";

interface MobileMenuSheetProps {
  dashboardMenu: readonly { readonly id: DashboardTab; readonly label: string; readonly icon: any; }[];
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  onSignOut: () => void;
  reportsLength: number;
}

export function MobileMenuSheet({
  dashboardMenu,
  activeTab,
  onTabChange,
  onSignOut,
  reportsLength,
}: MobileMenuSheetProps) {
  const { isOpen, onOpenChange } = useMobileMenu();

  const handleTabChange = (tabId: string) => {
    onTabChange(tabId as DashboardTab);
    onOpenChange(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-64 p-0">
        <div className="flex h-full flex-col bg-card">
          {/* Logo */}
          <div className="border-b border-primary/20 px-6 py-4">
            <h2 className="font-display text-lg font-bold">Menu</h2>
          </div>

          {/* Menu items */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {dashboardMenu.map((item) => (
              <Button
                key={item.id}
                variant={activeTab === item.id ? "default" : "ghost"}
                className="w-full justify-start gap-2"
                onClick={() => handleTabChange(item.id)}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            ))}
          </nav>

          {/* Stats rapides */}
          <div className="border-t border-primary/20 p-3 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Signalements</span>
              <Badge variant="secondary">{reportsLength}</Badge>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Statut</span>
              <Badge variant="outline">Citoyen</Badge>
            </div>
            <Button
              variant="outline"
              className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 mt-2"
              onClick={() => {
                onSignOut();
                toast.success("Déconnexion réussie");
                onOpenChange(false);
              }}
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
