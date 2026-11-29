import { useCallback, useEffect, useId, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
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
import {
  ArrowLeft,
  FileText,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { cn } from "@/lib/utils";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

interface SearchResult {
  id: string | number;
  type: "report" | "user";
  title?: string;
  name?: string;
  full_name?: string;
  city?: string;
  role?: string;
}

interface SuperAdminHeaderProps {
  title?: string;
  icon?: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  onMenuClick?: () => void;
  onLogout?: () => void;
}

const quickLinks = [
  { to: "/superadmin/dashboard", label: "Tableau de bord" },
  { to: "/superadmin/signalements", label: "Signalements" },
  { to: "/superadmin/utilisateurs", label: "Utilisateurs" },
  { to: "/superadmin/statistiques", label: "Statistiques" },
];

export function SuperAdminHeader({ showBackButton = false, onBack, onMenuClick, onLogout }: SuperAdminHeaderProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { admin, signOut } = useSuperAdminAuth();
  const activeLayoutId = useId();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const performSearch = useCallback(async (query: string) => {
    try {
      const token = localStorage.getItem("admin_token");
      const response = await fetch(`${API_URL}/admin/search?q=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data: SearchResult[] = await response.json();
        setSearchResults(data);
        setIsOpen(true);
      }
    } catch (error) {
      console.error("Erreur recherche:", error);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        void performSearch(searchQuery);
      } else {
        setSearchResults([]);
        setIsOpen(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, performSearch]);

  const initials = (admin?.full_name || admin?.email || "?")
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      signOut();
    }
    setShowLogoutDialog(false);
  };

  const isActiveLink = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  return (
    <header className="sticky top-3 z-40 mx-3 rounded-full border border-border/60 bg-card/70 py-1.5 text-foreground shadow-[0_10px_32px_rgba(0,0,0,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#0b0c0f]/70 dark:text-white dark:shadow-[0_10px_32px_rgba(0,0,0,0.22)] md:mx-6">
      <div className="mx-auto flex h-12 w-full max-w-[1400px] items-center gap-2.5 px-4 sm:px-6 lg:gap-5 lg:px-8">
        {showBackButton && onBack && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onBack}
            aria-label="Retour"
            className="h-8 w-8 shrink-0 rounded-full text-muted-foreground hover:bg-accent hover:text-primary dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}

        <Link to="/superadmin/dashboard" className="flex shrink-0 items-center gap-2" aria-label="CityFix Bénin, super administration">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_4px_16px_rgba(255,104,55,0.28)]">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden whitespace-nowrap text-[13px] font-bold sm:block">
            CityFix <span className="text-primary">Bénin</span>
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-0.5 lg:flex" aria-label="Navigation rapide super administrateur">
          {quickLinks.map((link) => {
            const active = isActiveLink(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-primary dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={activeLayoutId}
                    className="absolute inset-0 rounded-full bg-primary/10"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="relative min-w-0 flex-1 lg:w-44 lg:flex-none xl:w-56">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground dark:text-slate-400" aria-hidden="true" />
          <Popover open={isOpen && searchResults.length > 0} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
              <Input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onFocus={() => setIsOpen(true)}
                placeholder="Rechercher..."
                aria-label="Rechercher dans l’administration"
                className="h-8 rounded-full border-border/60 bg-background/70 pl-8 text-xs text-foreground placeholder:text-muted-foreground shadow-none focus-visible:ring-primary dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500"
              />
            </PopoverTrigger>
            <PopoverContent className="w-[350px] p-0" align="center">
              <Command>
                <CommandInput placeholder="Rechercher..." value={searchQuery} onValueChange={setSearchQuery} />
                <CommandList>
                  <CommandEmpty>Aucun résultat trouvé</CommandEmpty>
                  <CommandGroup heading="Signalements">
                    {searchResults.filter((result) => result.type === "report").map((result) => (
                      <CommandItem
                        key={result.id}
                        onSelect={() => {
                          navigate(`/superadmin/signalements/${result.id}`);
                          setIsOpen(false);
                        }}
                      >
                        <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
                        <span className="truncate">{result.title}</span>
                        <span className="ml-auto shrink-0 text-xs text-muted-foreground">{result.city}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  <CommandGroup heading="Utilisateurs">
                    {searchResults.filter((result) => result.type === "user").map((result) => (
                      <CommandItem
                        key={result.id}
                        onSelect={() => {
                          navigate("/superadmin/utilisateurs");
                          setIsOpen(false);
                        }}
                      >
                        <Users className="mr-2 h-4 w-4" aria-hidden="true" />
                        <span className="truncate">{result.name || result.full_name}</span>
                        <span className="ml-auto shrink-0 text-xs text-muted-foreground">{result.role}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        <div className="hidden lg:block">
          <ThemeToggle className="h-8 w-8 border border-border/60 dark:border-white/20 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white" />
        </div>

        <div className="flex shrink-0 items-center gap-2 rounded-full border border-border/60 bg-card/70 py-1 pl-1 pr-2 dark:border-white/10 dark:bg-white/[0.06]">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="bg-primary/15 text-[11px] font-bold text-primary">
              {initials || <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
            </AvatarFallback>
          </Avatar>
          <div className="hidden min-w-0 md:block">
            <p className="max-w-28 truncate text-xs font-semibold">{admin?.full_name || "Super administrateur"}</p>
            <p className="flex items-center gap-1 text-[10px] text-muted-foreground dark:text-slate-400">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Super admin
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setShowLogoutDialog(true)}
          className="hidden h-8 w-8 rounded-full text-muted-foreground hover:bg-accent hover:text-destructive dark:text-slate-400 dark:hover:bg-white/10 md:flex"
          aria-label="Se déconnecter"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </Button>

        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle className="h-8 w-8 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            className="h-8 w-8 rounded-full border border-border/60 bg-background/70 text-foreground hover:bg-accent dark:border-white/15 dark:bg-transparent dark:text-slate-200 dark:hover:bg-white/10"
            aria-label="Ouvrir le menu"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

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
            <AlertDialogAction onClick={handleLogout}>Se déconnecter</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
