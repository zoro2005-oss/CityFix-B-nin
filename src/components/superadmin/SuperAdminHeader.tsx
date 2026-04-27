import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Shield, 
  Menu,
  ArrowLeft,
  Search,
  FileText,
  Users
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";

interface SuperAdminHeaderProps {
  title?: string;
  icon?: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  onMenuClick?: () => void;
}

export function SuperAdminHeader({
  title = "Super Admin",
  icon = <Shield className="h-6 w-6 text-white" />,
  showBackButton = false,
  onBack,
  onMenuClick,
}: SuperAdminHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);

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
    <header className="bg-gradient-to-r from-primary via-primary/90 to-accent shadow-xl border-b border-primary/20 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Section gauche - Titre */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="flex items-center gap-3">
              {showBackButton && onBack && (
                <Button
                  onClick={onBack}
                  variant="outline"
                  size="sm"
                  className="gap-2 border-primary/30 text-white hover:bg-primary/80 hidden sm:flex"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </Button>
              )}
              
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary/30 rounded-lg shadow-inner">
                  {icon}
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
                  {title}
                </h1>
              </div>
            </div>
          </div>

          {/* Barre de recherche globale - NOUVEAU */}
          <div className="flex-1 max-w-md hidden md:block">
            <Popover open={isOpen && searchResults.length > 0} onOpenChange={setIsOpen}>
              <PopoverTrigger asChild>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Rechercher un signalement, un utilisateur..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsOpen(true)}
                    className="pl-10 bg-background/50 border-primary/30 focus-visible:ring-primary"
                  />
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-[400px] p-0" align="end">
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
          <div className="flex items-center gap-3 flex-shrink-0">
            {onMenuClick && (
              <Button
                onClick={onMenuClick}
                variant="ghost"
                size="sm"
                className="block text-white hover:bg-primary/80"
              >
                <Menu className="h-5 w-5" />
              </Button>
            )}
          </div>


        </div>
      </div>
    </header>
  );
}
