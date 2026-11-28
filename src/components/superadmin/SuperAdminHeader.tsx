import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Shield, 
  Menu,
  ArrowLeft,
  Search,
  FileText,
  Users,
  LogOut
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";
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

interface SuperAdminHeaderProps {
  title?: string;
  icon?: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  onMenuClick?: () => void;
  onLogout?: () => void;
}

export function SuperAdminHeader({
  title = "Super Admin",
  icon = <Shield className="h-6 w-6 text-primary" />,
  showBackButton = false,
  onBack,
  onMenuClick,
  onLogout,
}: SuperAdminHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        performSearch(searchQuery);
      } else {
        setSearchResults([]);
        setIsOpen(false);
      }
    }, 300); // Debounce 300ms
    
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const performSearch = async (query: string) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`http://localhost:3001/admin/search?q=${query}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data);
        setIsOpen(true);
      }
    } catch (error) {
      console.error('Erreur recherche:', error);
    }
  };



  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center border-b border-border/70 bg-card/90 px-3 shadow-soft backdrop-blur-xl sm:px-6">
      <div className="flex items-center justify-between gap-4 sm:gap-6 w-full">
        {/* Section gauche - Titre + Retour */}
        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0 min-w-0">
          {showBackButton && onBack && (
            <Button
              onClick={onBack}
              variant="ghost"
              size="sm"
              className="hidden flex-shrink-0 gap-2 text-muted-foreground hover:bg-accent hover:text-primary sm:flex"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Button>
          )}
          
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="flex flex-shrink-0 items-center justify-center rounded-xl bg-accent p-1.5 text-primary sm:p-2">
              {icon}
            </div>
            <h1 className="truncate whitespace-nowrap text-lg font-bold tracking-wide text-foreground sm:text-2xl">
              {title}
            </h1>
          </div>
        </div>

        {/* Barre de recherche - Centre */}
        <div className="hidden md:block flex-1 mx-3 max-w-sm">
          <Popover open={isOpen && searchResults.length > 0} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsOpen(true)}
                  aria-label="Rechercher dans l’administration"
                  className="h-11 rounded-full border-border/70 bg-background/80 pl-10 text-sm shadow-sm"
                />
              </div>
            </PopoverTrigger>
            <PopoverContent className="w-[350px] p-0" align="center">
              <Command>
                <CommandInput placeholder="Rechercher..." value={searchQuery} onValueChange={setSearchQuery} />
                <CommandList>
                  <CommandEmpty>Aucun résultat trouvé</CommandEmpty>
                  
                  {/* Signalements */}
                  <CommandGroup heading="Signalements">
                    {searchResults.filter((r: any) => r.type === 'report').map((result: any) => (
                      <CommandItem
                        key={result.id}
                        onSelect={() => {
                          window.location.href = `/superadmin/signalements/${result.id}`;
                          setIsOpen(false);
                        }}
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        <span className="truncate">{result.title}</span>
                        <Badge variant="outline" className="ml-auto flex-shrink-0">
                          {result.city}
                        </Badge>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  
                  {/* Utilisateurs */}
                  <CommandGroup heading="Utilisateurs">
                    {searchResults.filter((r: any) => r.type === 'user').map((result: any) => (
                      <CommandItem
                        key={result.id}
                        onSelect={() => {
                          window.location.href = `/superadmin/utilisateurs`;
                          setIsOpen(false);
                        }}
                      >
                        <Users className="mr-2 h-4 w-4" />
                        <span className="truncate">{result.name}</span>
                        <Badge variant="secondary" className="ml-auto flex-shrink-0">
                          {result.role}
                        </Badge>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        {/* Section droite - Bouton Menu */}
        <div className="flex flex-shrink-0 items-center gap-2">
          <ThemeToggle className="h-10 w-10" />
          {onLogout && (
            <Button
              onClick={() => setShowLogoutDialog(true)}
              variant="ghost"
              size="sm"
              className="hidden gap-2 rounded-full text-muted-foreground hover:bg-accent hover:text-destructive sm:flex"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Déconnexion
            </Button>
          )}
          {onMenuClick && (
            <Button
              onClick={onMenuClick}
              variant="ghost"
              size="sm"
              className="rounded-full text-muted-foreground hover:bg-accent hover:text-primary lg:hidden"
              aria-label="Ouvrir le menu d’administration"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </Button>
          )}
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
            <AlertDialogAction
              onClick={() => {
                onLogout?.();
                setShowLogoutDialog(false);
              }}
            >
              Se déconnecter
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
