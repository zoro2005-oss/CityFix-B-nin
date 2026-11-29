import { FileText, LayoutDashboard, MapPinned } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

export type MunicipalTab = "overview" | "zone" | "reports";

const items = [
  { id: "overview" as const, label: "Accueil", icon: LayoutDashboard, to: "/municipal/dashboard" },
  { id: "zone" as const, label: "Ma zone", icon: MapPinned, to: "/municipal/zone" },
  { id: "reports" as const, label: "Signalements", icon: FileText, to: "/municipal/signalements" },
];

export function MunicipalBottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const activeTab: MunicipalTab = pathname.startsWith("/municipal/signalements")
    ? "reports"
    : pathname.startsWith("/municipal/zone")
      ? "zone"
      : "overview";

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background/90 backdrop-blur-md sidebar:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.to)}
              className={`flex min-w-[72px] flex-col items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-medium transition-colors ${
                active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/60"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
