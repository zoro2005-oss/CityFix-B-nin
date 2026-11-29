import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut, MapPinned, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import type { DashboardTab } from "@/pages/Dashboard";

interface MobileMenuSheetProps {
  dashboardMenu: readonly { readonly id: DashboardTab; readonly label: string; readonly icon: LucideIcon }[];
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
