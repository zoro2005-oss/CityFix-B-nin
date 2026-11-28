import { useState, useEffect, useRef } from "react";
import { useCitizenAuth } from "./useCitizenAuth";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export function useVote(reportId: string) {
  const { user, token } = useCitizenAuth();
  const [hasVoted, setHasVoted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const checkedRef = useRef<string | null>(null);

  // Vérifier si l'utilisateur a déjà voté pour ce signalement
  useEffect(() => {
    if (!token || !reportId) return;

    // Si ce reportId a déjà été vérifié, skip
    if (checkedRef.current === reportId) return;

    const checkVote = async () => {
      try {
        const res = await fetch(`${API_URL}/reports/${reportId}/vote/check`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setHasVoted(data.hasVoted);
          checkedRef.current = reportId; // Mémoriser qu'on a vérifié ce reportId
        }
      } catch (error) {
        // Silencieux - pas critique
        console.error("Erreur vérification vote:", error);
      }
    };

    checkVote();
  }, [reportId, token]);

  // Réinitialiser le ref si déconnexion
  useEffect(() => {
    if (!token) {
      checkedRef.current = null;
      setHasVoted(false);
    }
  }, [token]);

  // Toggler le vote (ajouter ou supprimer)
  const toggleVote = async () => {
    if (!user || !token) {
      toast.error("Connectez-vous pour voter");
      return;
    }

    try {
      setIsLoading(true);
      const res = await fetch(`${API_URL}/reports/${reportId}/vote`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erreur lors du vote");
      }

      const data = await res.json();
      // Le backend retourne { hasVoted: true/false, votesCount: nombre }
      setHasVoted(data.hasVoted);

      // Déclencher un événement custom pour que ReportCard 
      // mette à jour le compteur de votes
      window.dispatchEvent(new CustomEvent("vote-updated", {
        detail: { reportId, votes: data.votesCount, hasVoted: data.hasVoted }
      }));

    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Erreur lors du vote";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return { hasVoted, toggleVote, isLoading };
}
