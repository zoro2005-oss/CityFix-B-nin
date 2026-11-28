import { Home, ScanSearch, ClipboardList, User } from "lucide-react";
import { useNavigate } from "react-router-dom";

type MunicipalTab = 'overview' | 'zone' | 'reports';

interface MunicipalBottomNavProps {
  activeTab: MunicipalTab;
  onTabChange: (tab: MunicipalTab) => void;
}

const menu = [
  { id: 'overview' as MunicipalTab, label: "Accueil", icon: Home },
  { id: 'zone' as MunicipalTab, label: "Visuel", icon: ScanSearch },
];

export function MunicipalBottomNav({ activeTab, onTabChange }: MunicipalBottomNavProps) {
  const navigate = useNavigate();

  const handleAccueil = () => {
    navigate('/dashboard', { state: { tab: 'overview' } });
  };

  const handleVisuel = () => {
    navigate('/dashboard', { state: { tab: 'zone' } });
  };

  const handleSignalements = () => {
    onTabChange('reports');
    navigate('/signalements');
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t z-40">
      <div className="flex items-center justify-around px-1 h-16 relative">
        {/* Accueil */}
        <button
          onClick={handleAccueil}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors flex-1 ${
            activeTab === 'overview'
              ? "text-primary bg-primary/10"
              : "text-muted-foreground hover:bg-accent/50"
          }`}
        >
          <Home className="h-5 w-5" />
          <span className="text-xs mt-1 leading-tight text-center">Accueil</span>
        </button>

        {/* Visuel - BOUTON ARRONDI JAUNE */}
        <button
          onClick={handleVisuel}
          className="flex flex-col items-center justify-center w-14 h-14 rounded-full bg-amber-400 text-white shadow-xl hover:bg-amber-500 transition-all hover:scale-110 active:scale-95 border-4 border-background"
        >
          <ScanSearch className="h-5 w-5" />
          <span className="text-[10px] mt-0.5">Visuel</span>
        </button>

        {/* Bouton central Signalements - PLAT COMME LES AUTRES */}
        <button
          onClick={handleSignalements}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors flex-1 ${
            activeTab === 'reports'
              ? "text-primary bg-primary/10"
              : "text-muted-foreground hover:bg-accent/50"
          }`}
        >
          <ClipboardList className="h-6 w-6" />
          <span className="text-xs mt-1 leading-tight text-center">Signalements</span>
        </button>
      </div>
    </nav>
  );
}
