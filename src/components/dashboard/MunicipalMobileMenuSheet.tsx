import { Building2, ChevronRight, LogOut, MapPinned, X, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useMobileMenu } from "@/contexts/MobileMenuContext";
import type { MunicipalUser } from "@/hooks/useMunicipalAuth";

interface MunicipalMenuItem {
  label: string;
  icon: LucideIcon;
  to: string;
  active?: boolean;
  section?: string;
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

  const handleSignOut = () => {
    onSignOut();
    onOpenChange(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[min(88vw,320px)] !bg-card/30 p-0 backdrop-blur-xl dark:!bg-[#0b0c0f]/30">
        <div className="flex h-full flex-col bg-card/30 backdrop-blur-xl dark:bg-[#0b0c0f]/30">
          <SheetHeader className="flex flex-row items-center justify-between space-y-0 border-b border-primary/20 px-5 py-4 text-left">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
                <MapPinned className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <SheetTitle className="font-display text-base font-bold tracking-tight">
                  CityFix <span className="text-primary">Bénin</span>
                </SheetTitle>
                <SheetDescription>{city || municipal?.city || "Administration locale"}</SheetDescription>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="Fermer le menu">
              <X className="h-5 w-5" />
            </Button>
          </SheetHeader>

          <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label="Navigation municipale mobile">
            {items.map((item, index) => {
              const Icon = item.icon;
              const showSection = Boolean(item.section && item.section !== items[index - 1]?.section);
              return (
                <div key={item.to}>
                  {showSection && (
                    <p className="px-2 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      {item.section}
                    </p>
                  )}
                  <Button
                    type="button"
                    variant={item.active ? "default" : "ghost"}
                    className="w-full justify-start gap-2 rounded-full"
                    onClick={() => {
                      navigate(item.to);
                      onOpenChange(false);
                    }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="flex-1 text-left">{item.label}</span>
                    <ChevronRight className="h-4 w-4 opacity-60" aria-hidden="true" />
                  </Button>
                </div>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-primary/20 p-4">
            <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card/70 p-3 dark:border-white/10 dark:bg-white/[0.04]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{municipal?.full_name || "Admin municipal"}</p>
                <p className="truncate text-[11px] text-muted-foreground">{municipal?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle className="h-10 w-10 rounded-full border border-border/60 dark:border-white/20 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white" />
              <Button
                variant="outline"
                className="flex-1 justify-start gap-2 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4" />
                Se déconnecter
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
