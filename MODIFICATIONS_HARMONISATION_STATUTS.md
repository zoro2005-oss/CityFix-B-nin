# 🎯 Harmonisation des Statuts & Endpoint "Mes Signalements"

## ✅ Modifications appliquées

---

## MODIFICATION 1 — Harmoniser les types TypeScript

### Fichier : `src/types/report.ts`

#### Avant :
```typescript
export type ReportStatus = "reported" | "in_progress" | "resolved" | "rejected";
```

#### Après :
```typescript
// Statuts des signalements
// - pending: En attente de validation (nouveau statut initial)
// - reported: Signalé (ancien statut, garder pour compatibilité)
// - in_progress: En cours de traitement
// - confirmed: Confirmé et visible publiquement
// - resolved: Résolu et visible publiquement
// - rejected: Rejeté, non visible publiquement
export type ReportStatus = 
  | "pending"
  | "reported"
  | "in_progress"
  | "confirmed"
  | "resolved"
  | "rejected";
```

#### STATUS_LABELS mis à jour :
```typescript
export const STATUS_LABELS: Record<ReportStatus, string> = {
  pending: "En attente",
  reported: "Signalé",
  in_progress: "En cours",
  confirmed: "Confirmé",
  resolved: "Résolu",
  rejected: "Rejeté",
};
```

✅ **Résultat** : Le type `ReportStatus` inclut maintenant tous les statuts possibles.

---

## MODIFICATION 2 — Nettoyer les options de filtre côté citoyen

### Fichier : `src/pages/Signalements.tsx`

#### Avant :
```typescript
const statuses = Object.entries(STATUS_LABELS) as [ReportStatus, string][];

// Affichait TOUS les statuts dans le filtre
{statuses.map(([key, label]) => (
  <option key={key} value={key}>{label}</option>
))}
```

#### Après :
```typescript
// Options de statut visibles publiquement uniquement
// On n'affiche pas "pending", "reported" ou "rejected" car ce sont des statuts internes
const statusOptions = [
  { value: "all", label: "Tous les statuts" },
  { value: "confirmed", label: "Confirmé" },
  { value: "resolved", label: "Résolu" },
];

// N'affiche que les statuts publics
{statusOptions.map((option) => (
  <option key={option.value} value={option.value}>
    {option.label}
  </option>
))}
```

✅ **Résultat** : Les citoyens ne voient que les signalements "confirmed" et "resolved" dans les filtres.

---

## MODIFICATION 3 — Sécuriser useReportsBackend

### Fichier : `src/hooks/useReportsBackend.ts`

#### Avant :
```typescript
export function useReportsBackend() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const createReport = async (formData: FormData): Promise<Report> => {
    try {
      // Logique complexe pour trouver le token
      const response = await fetch('http://localhost:3001/users/profile', {
        credentials: 'include',
      });
      
      let token = '';
      if (response.ok) {
        token = 'cookie-auth';
      } else {
        // Fallback Supabase...
      }
      // ...
    }
  };
}
```

#### Après :
```typescript
import { useCitizenAuth } from "./useCitizenAuth";

export function useReportsBackend() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Extraire le token du hook d'authentification citoyen
  const { token } = useCitizenAuth();

  const createReport = async (formData: FormData): Promise<Report> => {
    try {
      // Utiliser le token du hook useCitizenAuth
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const reportData = await api.createReport(token, formData);
      return reportData.report;
    } catch (err: any) {
      console.error('Erreur création signalement:', err);
      throw err;
    }
  };
}
```

✅ **Résultat** : 
- Code simplifié
- Utilise le token correct de `useCitizenAuth()`
- Message d'erreur clair si token manquant

---

## MODIFICATION 4 — Endpoint "Mes Signalements" côté backend

### Fichier : `server/server.js`

#### Nouvelle route ajoutée :

```javascript
// ============================================================
// SIGNALEMENTS - Mes signalements (utilisateur connecté)
// Retourne TOUS les statuts pour le citoyen connecté
// ============================================================
app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();

    // Récupérer tous les signalements de l'utilisateur connecté
    // sans filtrage de statut (inclut pending, rejected, etc.)
    const [reports] = await connection.query(
      `SELECT r.*, p.full_name as reporter_name
       FROM reports r
       LEFT JOIN profiles p ON r.user_id = p.user_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    await connection.release();

    res.json(reports);

  } catch (error) {
    console.error('Error getting my reports:', error);
    res.status(500).json({ error: error.message });
  }
});
```

#### Fonction API client ajoutée :

**Fichier** : `src/integrations/api/client.ts`

```typescript
// Récupérer les signalements de l'utilisateur connecté (tous statuts)
async getMyReports(token: string) {
  const response = await fetch(`${API_URL}/reports/my-reports`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to get my reports');
  }

  const data = await response.json();
  return normalizeReportDates(data);
}
```

✅ **Résultat** : 
- Endpoint protégé par token
- Retourne TOUS les signalements du citoyen (y compris pending/rejected)
- Nécessite authentification

---

## MODIFICATION 5 — Utiliser la nouvelle route dans le dashboard

### Fichier : `src/pages/dashboard/MesSignalements.tsx`

#### Avant :
```typescript
import { useReportsBackend } from "@/hooks/useReportsBackend";

export default function MesSignalements() {
  const { reports, loading } = useReportsBackend();
  const { user } = useCitizenAuth();
  
  // Filtrer uniquement les signalements de l'utilisateur connecté
  const userReports = (reports || []).filter(
    report => (report as any).user_id === user?.id
  );
  
  // Problème : useReportsBackend utilise GET /reports
  // qui ne retourne que "confirmed" et "resolved"
  // Donc les signalements "pending" et "rejected" n'apparaissent PAS
}
```

#### Après :
```typescript
import { useState, useEffect } from "react";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { api } from "@/integrations/api/client";
import type { Report } from "@/types/report";

export default function MesSignalements() {
  const { user, token } = useCitizenAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  // Charger les signalements de l'utilisateur via l'endpoint dédié
  // Cet endpoint retourne TOUS les statuts (y compris pending et rejected)
  useEffect(() => {
    const loadMyReports = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const userReports = await api.getMyReports(token);
        setReports(userReports);
      } catch (error) {
        console.error('Erreur chargement mes signalements:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMyReports();
  }, [token]);
  
  // reports contient maintenant TOUS les signalements du citoyen
}
```

✅ **Résultat** : 
- Affiche TOUS les signalements du citoyen
- Inclut "pending" (en attente de validation)
- Inclut "rejected" (rejetés)
- Utilise l'endpoint dédié `/reports/my-reports`

---

## 📊 Résumé des statuts

### Statuts visibles publiquement (`GET /reports`)
- ✅ `confirmed` - Confirmé et visible
- ✅ `resolved` - Résolu et visible

### Statuts internes (uniquement pour l'auteur via `GET /reports/my-reports`)
- 🔒 `pending` - En attente de validation
- 🔒 `reported` - Signalé (ancien statut, compatibilité)
- 🔒 `rejected` - Rejeté par un admin

### Statuts de traitement (visibles par admin et auteur)
- 🔧 `in_progress` - En cours de traitement

---

## 🔄 Workflow complet des signalements

```
1. Citizen crée signalement
   ↓
2. Statut initial = "pending"
   ↓
3. Visible sur "/mes-signalements" (auteur uniquement) ✅
   ↓
4. NON visible sur "/signalements" (public) ❌
   ↓
5. SuperAdmin modère :
   ├─ Confirme → "confirmed" → Visible publiquement ✅
   ├─ En cours → "in_progress" → Visible publiquement ✅
   ├─ Résolu → "resolved" → Visible publiquement ✅
   └─ Rejeté → "rejected" → NON visible publiquement ❌
```

---

## 🧪 Comment tester

### Test 1 — Création de signalement
1. **Connecte-toi** en citoyen
2. **Crée un signalement** sur `/signaler`
3. **Vérifie** : Statut = "pending"

### Test 2 — Mes Signalements (dashboard citoyen)
1. **Va sur** `/dashboard` → "Mes Signalements"
2. **Vérifie** :
   - ✅ Le signalement "pending" apparaît
   - ✅ Tous les statuts sont visibles
   - ✅ Badge affiche "En attente"

### Test 3 — Page publique Signalements
1. **Va sur** `/signalements` (page publique)
2. **Vérifie** :
   - ✅ Le signalement "pending" n'apparaît PAS
   - ✅ Seuls "confirmed" et "resolved" apparaissent
   - ✅ Filtre statut montre uniquement "Confirmé" et "Résolu"

### Test 4 — Confirmation par SuperAdmin
1. **Connecte-toi** en SuperAdmin
2. **Va dans** `/superadmin/signalements`
3. **Change le statut** à "confirmed"
4. **Retourne sur** `/signalements` (public)
5. **Vérifie** : Le signalement apparaît maintenant ✅

---

## 📋 Fichiers modifiés

| Fichier | Modification | Lignes |
|---------|-------------|--------|
| `src/types/report.ts` | Ajout statuts pending/confirmed | ~15 |
| `src/pages/Signalements.tsx` | Filtres statut publics uniquement | ~10 |
| `src/hooks/useReportsBackend.ts` | Utiliser token de useCitizenAuth | ~15 |
| `server/server.js` | Route GET /reports/my-reports | ~30 |
| `src/integrations/api/client.ts` | Fonction getMyReports() | ~15 |
| `src/pages/dashboard/MesSignalements.tsx` | Utiliser endpoint dédié | ~40 |

---

## 🎯 Règles respectées

- ✅ Clés localStorage non modifiées (`citizen_token`, `citizen_user`, `citizen_role`)
- ✅ Routes SuperAdmin non modifiées
- ✅ Isolation CitizenAuthProvider / SuperAdminAuthProvider conservée
- ✅ Compatibilité avec composants existants
- ✅ Commentaires clairs sur chaque modification

---

**Généré le** : 14 avril 2026  
**Status** : ✅ Toutes les modifications appliquées avec succès  
**Impact** : 🎯 Workflow de modération complet, visibilité contrôlée des signalements
