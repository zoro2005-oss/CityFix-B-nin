import { Building2, FileText, LayoutDashboard, LogOut, MapPinned, Menu } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { MunicipalBottomNav } from "@/components/layout/MunicipalBottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { MunicipalMobileMenuSheet } from "@/components/dashboard/MunicipalMobileMenuSheet";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";
import { Button } from "@/components/ui/button";

interface MunicipalLayoutProps {
  children: React.ReactNode;
}

export function MunicipalLayout({ children }: MunicipalLayoutProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { municipal, signOut } = useMunicipalAuth();
  const { onOpenChange } = useMobileMenu();

  const active = pathname.startsWith("/municipal/signalements")
    ? "reports"
    : pathname.startsWith("/municipal/zone")
      ? "zone"
      : "overview";

  const menu = [
    { id: "overview", label: "Vue d'ensemble", icon: LayoutDashboard, to: "/municipal/dashboard" },
    { id: "zone", label: "Ma zone", icon: MapPinned, to: "/municipal/zone" },
    { id: "reports", label: "Signalements", icon: FileText, to: "/municipal/signalements" },
  ] as const;

  const currentLabel = menu.find((item) => item.id === active)?.label ?? "Espace Municipal";

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        items={menu.map((item) => ({
          id: item.id,
          label: item.label,
          icon: item.icon,
          active: active === item.id,
          onClick: () => navigate(item.to),
        }))}
      />

      <div className="sidebar:pl-[250px]">
        <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 md:px-6">
            <Button
              variant="ghost"
              size="icon"
              className="sidebar:hidden"
              onClick={() => onOpenChange(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <div className="flex items-center gap-2.5">
              <div className="cf-card flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Building2 className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">CityFix</p>
                <h1 className="font-display text-sm font-semibold md:text-base">{currentLabel}</h1>
              </div>
            </div>

            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right md:block">
                <p className="text-sm font-medium">{municipal?.full_name || "Administrateur municipal"}</p>
                <p className="text-xs text-muted-foreground">{municipal?.email}</p>
              </div>
              <Button variant="outline" size="icon" className="hidden sidebar:inline-flex" onClick={signOut} aria-label="Se déconnecter">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 md:px-6 sidebar:pb-10">{children}</main>
      </div>

      <MunicipalBottomNav />
      <MunicipalMobileMenuSheet
        items={menu.map((item) => ({ label: item.label, icon: item.icon, to: item.to, active: active === item.id }))}
        municipal={municipal}
        city={municipal?.city}
        onSignOut={signOut}
      />
    </div>
  );
}
