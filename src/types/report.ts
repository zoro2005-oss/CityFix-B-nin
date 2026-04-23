export type ReportCategory =
  | "road"
  | "lighting"
  | "flood"
  | "waste"
  | "traffic"
  | "water"
  | "electricity"
  | "infrastructure";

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
  votes_count?: number; // Nombre total de votes (du backend)
  commentsCount: number;
  createdAt: string;
  authorName: string;
  authorAvatar?: string;
  rejectionReason?: string; // Motif du rejet par le SuperAdmin
  rejectionCount?: number; // Nombre de fois que le signalement a été rejeté
  claimedBy?: string | null; // ID de l'admin municipal qui a pris en charge
}

export const CATEGORY_LABELS: Record<ReportCategory, string> = {
  road: "Routes dégradées",
  lighting: "Lampadaires cassés",
  flood: "Inondations",
  waste: "Déchets",
  traffic: "Feux de signalisation",
  water: "Problèmes d'eau",
  electricity: "Électricité",
  infrastructure: "Infrastructures",
};

export const CATEGORY_ICONS: Record<ReportCategory, string> = {
  road: "🛣️",
  lighting: "💡",
  flood: "🌊",
  waste: "🗑️",
  traffic: "🚦",
  water: "💧",
  electricity: "⚡",
  infrastructure: "🏗️",
};

export const STATUS_LABELS: Record<ReportStatus, string> = {
  pending: "En attente",
  reported: "Signalé",
  in_progress: "En cours",
  confirmed: "Confirmé",
  resolved: "Résolu",
  rejected: "Rejeté",
};
