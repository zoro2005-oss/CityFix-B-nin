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
      // Le backend retourne { hasVoted: true/false, votes: nombre }
      setHasVoted(data.hasVoted);

      // Déclencher un événement custom pour que ReportCard 
      // mette à jour le compteur de votes
      window.dispatchEvent(new CustomEvent("vote-updated", {
        detail: { reportId, votes: data.votes, hasVoted: data.hasVoted }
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

### Fichier 2: src/components/reports/ReportCard.tsx
```typescript
import { Card, CardContent } from "@/components/ui/card";
import { Report, CATEGORY_ICONS, CATEGORY_LABELS } from "@/types/report";
import { StatusBadge } from "./StatusBadge";
import { ThumbsUp, MessageCircle, MapPin, Clock, Mic, Play, Pause } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { useVote } from "@/hooks/useVote";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export function ReportCard({ report }: { report: Report }) {
  const navigate = useNavigate();
  const { user } = useCitizenAuth();
  const { hasVoted, toggleVote, isLoading } = useVote(report.id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [localVotes, setLocalVotes] = useState(report.votes || 0);

  // Écouter les mises à jour de votes en temps réel
  useEffect(() => {
    const handleVoteUpdate = (e: CustomEvent) => {
      if (e.detail.reportId === report.id) {
        setLocalVotes(e.detail.votes);
      }
    };
    window.addEventListener("vote-updated", handleVoteUpdate as EventListener);
    return () => window.removeEventListener("vote-updated", handleVoteUpdate as EventListener);
  }, [report.id]);

  const handleVote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      toast.error("Connectez-vous pour voter");
      return;
    }
    toggleVote();
  };

  return (
    <Card
      className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1"
      onClick={() => navigate(`/signalements/${report.id}`)}
    >
      {report.imageUrl && (
        <div className="relative h-52 overflow-hidden">
          <img
            src={report.imageUrl}
            alt={report.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute left-3 top-3">
            <StatusBadge status={report.status} />
          </div>
          <div className="absolute right-3 top-3 rounded-full bg-card/90 px-2 py-1 text-xs font-medium backdrop-blur-sm">
            {CATEGORY_ICONS[report.category]} {CATEGORY_LABELS[report.category]}
          </div>
        </div>
      )}
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-display text-lg font-semibold leading-tight line-clamp-2 flex-1">
            {report.title}
          </h3>
          {report.audioUrl && (
            <div className="flex-shrink-0 bg-primary/10 rounded-full p-2" title="Note audio disponible">
              <Mic className="h-4 w-4 text-primary" />
            </div>
          )}
        </div>
        <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
          {report.description}
        </p>

        {/* Lecteur audio si présent */}
        {report.audioUrl && (
          <div className="mb-3 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Mic className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium">Note audio</span>
            </div>
            <audio
              controls
              src={report.audioUrl}
              className="w-full h-8"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
            />
          </div>
        )}

        <div className="mb-4 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span className="line-clamp-1">{report.address}, {report.city}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-3">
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
              <span className="font-medium">{localVotes}</span>
            </button>
            <span className="flex items-center gap-1 text-muted-foreground">
              <MessageCircle className="h-4 w-4" />
              <span>{report.commentsCount}</span>
            </span>
          </div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {(() => {
              try {
                const date = new Date(report.createdAt);
                if (isNaN(date.getTime())) {
                  return 'Date invalide';
                }
                return formatDistanceToNow(date, { addSuffix: true, locale: fr });
              } catch (error) {
                return 'Date invalide';
              }
            })()}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
```

---

### Fichier 3: Routes Backend - À ajouter dans server/server.js

Remplacer les anciennes routes votes (POST et DELETE `/reports/:report_id/vote`) par:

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
      'SELECT id, votes FROM reports WHERE id = ?',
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
      // Ajouter le vote
      await connection.query(
        'INSERT INTO votes (report_id, user_id) VALUES (?, ?)',
        [id, userId]
      );
      hasVoted = true;
    }

    // Compter le total de votes pour ce signalement
    const [countResult] = await connection.query(
      'SELECT COUNT(*) as count FROM votes WHERE report_id = ?',
      [id]
    );
    const votes = countResult[0].count;

    // Mettre à jour le champ votes dans reports
    await connection.query(
      'UPDATE reports SET votes = ? WHERE id = ?',
      [votes, id]
    );

    await connection.release();

    console.log(`Vote toggled for report ${id} by user ${userId}: hasVoted=${hasVoted}, total votes=${votes}`);

    res.json({ hasVoted, votes });

  } catch (error) {
    console.error('Error toggling vote:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});
```

---

### Fichier 4: Migration SQL - MIGRATION_VOTES_SQL.sql

```sql
-- ============================================================
-- MIGRATION VOTES - Créer table et colonne
-- ============================================================

-- Étape 1: Créer la table votes
CREATE TABLE IF NOT EXISTS `votes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID unique du vote',
  `report_id` VARCHAR(255) NOT NULL COMMENT 'ID du signalement',
  `user_id` VARCHAR(36) NOT NULL COMMENT 'ID de l''utilisateur qui vote',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Date du vote',
  UNIQUE KEY `unique_vote` (`report_id`, `user_id`) COMMENT 'Un seul vote par utilisateur par signalement',
  KEY `idx_report` (`report_id`) COMMENT 'Index pour les requêtes par signalement',
  KEY `idx_user` (`user_id`) COMMENT 'Index pour les requêtes par utilisateur'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tableau de vote pour les signalements';

-- Étape 2: Ajouter colonne votes à la table reports si elle n'existe pas
ALTER TABLE `reports` 
ADD COLUMN IF NOT EXISTS `votes` INT DEFAULT 0 COMMENT 'Nombre total de votes' AFTER `status`;

-- Étape 3: Initialiser les votes existants depuis la table votes
UPDATE `reports` 
SET `votes` = (
  SELECT COUNT(*) 
  FROM `votes` v 
  WHERE v.`report_id` = `reports`.`id`
);

-- Affichage des structures pour vérification
SHOW TABLES LIKE 'votes';
DESCRIBE `votes`;
DESCRIBE `reports`;

-- Vérifier les votes totaux
SELECT COUNT(*) as total_votes FROM `votes`;
SELECT COUNT(*) as reports_with_votes FROM `reports` WHERE `votes` > 0;
```

---

## 🎯 Utilisation

1. **Copier le contenu des fichiers 1 et 2** dans les fichiers TypeScript du projet
2. **Copier les routes du fichier 3** dans `server/server.js` (remplacer anciennes routes)
3. **Exécuter la migration SQL du fichier 4** dans phpMyAdmin
4. **Redémarrer backend et frontend**
5. **Tester le système de vote**

