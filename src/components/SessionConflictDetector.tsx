import { useEffect, useState } from 'react';
import { SessionManager } from '@/utils/sessionManager';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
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

export function SessionConflictDetector() {
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    const checkConflict = () => {
      if (SessionManager.hasConflictingSessions()) {
        setShowDialog(true);
      }
    };

    // Vérifier toutes les 5 secondes
    const interval = setInterval(checkConflict, 5000);
    checkConflict();

    return () => clearInterval(interval);
  }, []);

  const handleKeepBoth = () => {
    setShowDialog(false);
    toast.info("Les deux sessions sont actives - Attention aux conflits");
  };

  const handleKeepCitizen = () => {
    SessionManager.logoutAdmin();
    setShowDialog(false);
    toast.success("Session admin fermée");
    window.location.reload();
  };

  const handleKeepAdmin = () => {
    SessionManager.logoutCitizen();
    setShowDialog(false);
    toast.success("Session citoyenne fermée");
    window.location.reload();
  };

  return (
    <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Sessions multiples détectées</AlertDialogTitle>
          <AlertDialogDescription>
            Vous avez deux sessions actives (citoyenne et administrateur). 
            Cela peut causer des conflits. Que souhaitez-vous faire ?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleKeepBoth}>
            Garder les deux
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleKeepCitizen}>
            Garder session citoyenne
          </AlertDialogAction>
          <AlertDialogAction onClick={handleKeepAdmin}>
            Garder session admin
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
