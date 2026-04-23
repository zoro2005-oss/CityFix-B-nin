import { useState, useEffect } from "react";
import { useCitizenAuth } from "./useCitizenAuth";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export function useVote(reportId: string) {
  const { user, token } = useCitizenAuth();
  const [hasVoted, setHasVoted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Vérifier si l'utilisateur a déjà voté pour ce signalement
  useEffect(() => {
    if (!user || !token || !reportId) return;

    const checkVote = async () => {
      try {
        const res = await fetch(`${API_URL}/reports/${reportId}/vote/check`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setHasVoted(data.hasVoted);
        }
      } catch (error) {
        // Silencieux - pas critique
        console.error("Erreur vérification vote:", error);
      }
    };

    checkVote();
  }, [reportId, user, token]);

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

    } catch (error: any) {
      toast.error(error.message || "Erreur lors du vote");
    } finally {
      setIsLoading(false);
    }
  };

  return { hasVoted, toggleVote, isLoading };
}
