export type ReportCategory =
  | "road"
  | "lighting"
  | "flood"
  | "waste"
  | "traffic"
  | "water"
  | "electricity"
  | "infrastructure";

export type ReportStatus = "reported" | "in_progress" | "resolved" | "rejected";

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
  commentsCount: number;
  createdAt: string;
  authorName: string;
  authorAvatar?: string;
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
  reported: "Signalé",
  in_progress: "En cours",
  resolved: "Résolu",
  rejected: "Rejeté",
};
