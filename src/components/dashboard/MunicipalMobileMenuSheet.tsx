import { Building2, ChevronRight, LogOut, X, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
import type { MunicipalUser } from "@/hooks/useMunicipalAuth";

interface MunicipalMenuItem {
  label: string;
  icon: LucideIcon;
  to: string;
  active?: boolean;
}

interface MunicipalMobileMenuSheetProps {
  items: MunicipalMenuItem[];
  municipal: MunicipalUser | null;
  city?: string;
  onSignOut: () => void;
}

export function MunicipalMobileMenuSheet({ items, municipal, city, onSignOut }: MunicipalMobileMenuSheetProps) {
  const { isOpen, onOpenChange } = useMobileMenu();
  const navigate = useNavigate();

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[min(88vw,340px)] p-0">
        <SheetHeader className="border-b p-5 text-left">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="cf-card flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <SheetTitle className="font-display">Espace Municipal</SheetTitle>
                <SheetDescription>{city || municipal?.city || "Administration locale"}</SheetDescription>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="Fermer le menu">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </SheetHeader>

        <div className="flex h-[calc(100%-89px)] flex-col p-4">
          <nav className="space-y-1.5">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => {
                    navigate(item.to);
                    onOpenChange(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${
                    item.active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/60"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight className="h-4 w-4 opacity-60" />
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-3 border-t pt-4">
            {municipalEmail(municipal) && (
              <p className="truncate px-1 text-xs text-muted-foreground">{municipalEmail(municipal)}</p>
            )}
            <Button variant="outline" className="w-full justify-start gap-2" onClick={onSignOut}>
              <LogOut className="h-4 w-4" />
              Se déconnecter
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function municipalEmail(municipal: MunicipalUser | null) {
  return municipal?.email ?? "";
}
