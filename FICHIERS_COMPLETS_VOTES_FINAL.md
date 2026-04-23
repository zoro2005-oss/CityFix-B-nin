## 📋 Fichiers Complets - Prêts à Copier-Coller

### Fichier 1: src/hooks/useVote.ts
```typescript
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
```

---

### Fichier 2: src/components/reports/ReportCard.tsx (PARTIE PERTINENTE)

Sections à modifier:

```typescript
// 1. Import: Ajouter useEffect si pas présent
import { useState, useEffect } from "react";

// 2. Dans le composant, après les useState existants:
export function ReportCard({ report }: { report: Report }) {
  const navigate = useNavigate();
  const { user } = useCitizenAuth();
  const { hasVoted, toggleVote, isLoading } = useVote(report.id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  // ✅ AJOUTER CETTE LIGNE:
  const [localVotes, setLocalVotes] = useState(report.votes_count || report.votes || 0);

  // ✅ AJOUTER CET EFFECT:
  useEffect(() => {
    const handleVoteUpdate = (e: CustomEvent) => {
      if (e.detail.reportId === report.id) {
        setLocalVotes(e.detail.votes);
      }
    };
    window.addEventListener("vote-updated", handleVoteUpdate as EventListener);
    return () => window.removeEventListener("vote-updated", handleVoteUpdate as EventListener);
  }, [report.id]);

  // 3. Dans le JSX (button vote), remplacer:
  // ❌ {report.votes}
  // ✅ par:
  // {localVotes}

  // Exemple complet du bouton:
  <button
    onClick={handleVote}
    disabled={isLoading}
    className={cn(
      "flex items-center gap-1 transition-colors",
      hasVoted
        ? "text-primary font-semibold"
        : "text-muted-foreground hover:text-primary"
    )}
  >
    <ThumbsUp className={cn("h-4 w-4", hasVoted && "fill-primary")} />
    <span className="font-medium">{localVotes}</span>  {/* ✅ localVotes ici */}
  </button>
}
```

---

### Fichier 3: src/types/report.ts (INTERFACE Report)

```typescript
export interface Report {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  status: ReportStatus;
  imageUrl?: string;
  audioUrl?: string;
  latitude: number;
  longitude: number;
  city: string;
  address: string;
  votes: number;
  votes_count?: number; // ✅ AJOUTER CETTE LIGNE (optionnel pour compat BD)
  commentsCount: number;
  createdAt: string;
  authorName: string;
  authorAvatar?: string;
  rejectionReason?: string;
  rejectionCount?: number;
  claimedBy?: string | null;
}
```

---

### Fichier 4: server/server.js - Routes Votes (À REMPLACER)

Remplacer les anciennes routes de vote par celles-ci:

```javascript
// ============================================================
// VOTES - Vérifier si l'utilisateur a voté
// ============================================================
app.get('/reports/:id/vote/check', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const connection = await pool.getConnection();

    const [votes] = await connection.query(
      'SELECT id FROM votes WHERE report_id = ? AND user_id = ?',
      [id, userId]
    );

    await connection.release();

    res.json({ hasVoted: votes.length > 0 });

  } catch (error) {
    console.error('Error checking vote:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============================================================
// VOTES - Toggle le vote (ajouter ou retirer)
// ============================================================
app.post('/reports/:id/vote', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const connection = await pool.getConnection();

    // Vérifier que le signalement existe
    const [reports] = await connection.query(
      'SELECT id, votes_count FROM reports WHERE id = ?',
      [id]
    );

    if (reports.length === 0) {
      await connection.release();
      return res.status(404).json({ error: 'Signalement non trouvé' });
    }

    // Vérifier si l'utilisateur a déjà voté
    const [existing] = await connection.query(
      'SELECT id FROM votes WHERE report_id = ? AND user_id = ?',
      [id, userId]
    );

    let hasVoted;
    if (existing.length > 0) {
      // Supprimer le vote
      await connection.query(
        'DELETE FROM votes WHERE report_id = ? AND user_id = ?',
        [id, userId]
      );
      hasVoted = false;
    } else {
      // Ajouter le vote avec UUID généré par MySQL
      await connection.query(
        'INSERT INTO votes (id, report_id, user_id) VALUES (UUID(), ?, ?)',
        [id, userId]
      );
      hasVoted = true;
    }

    // Compter le total de votes pour ce signalement
    const [countResult] = await connection.query(
      'SELECT COUNT(*) as count FROM votes WHERE report_id = ?',
      [id]
    );
    const votesCount = Number(countResult[0].count);

    // Mettre à jour le champ votes_count dans reports
    await connection.query(
      'UPDATE reports SET votes_count = ? WHERE id = ?',
      [votesCount, id]
    );

    await connection.release();

    console.log(`✅ Vote toggle: report=${id} user=${userId} hasVoted=${hasVoted} total=${votesCount}`);

    res.json({ hasVoted, votesCount });

  } catch (error) {
    console.error('Erreur vote:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});
```

---

## 🔧 Checklist de Déploiement

- [ ] Remplacer le contenu de `src/hooks/useVote.ts` par le Fichier 1
- [ ] Mettre à jour `src/components/reports/ReportCard.tsx` (ajouter localVotes + useEffect)
- [ ] Mettre à jour `src/types/report.ts` (ajouter votes_count optionnel)
- [ ] Remplacer les routes de vote dans `server/server.js` par le Fichier 4
- [ ] Redémarrer backend: `npm run dev` dans `/server`
- [ ] Redémarrer frontend: `npm run dev` dans racine
- [ ] Tester: Clicker vote sur une carte → compteur s'incrémente
- [ ] Vérifier console backend: "✅ Vote toggle: ..."
- [ ] Vérifier console frontend: Aucune erreur Supabase
- [ ] Refresh page: Le vote doit être sauvegardé

