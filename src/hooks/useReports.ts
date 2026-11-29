import { useQuery } from "@tanstack/react-query";
import type { Report, ReportCategory, ReportStatus } from "@/types/report";
import { useCitizenAuth } from "./useCitizenAuth";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/$/, "");

interface ReportRow {
  id: string;
  title: string;
  description?: string;
  category: string;
  status: string;
  image_url?: string;
  audio_url?: string;
  latitude: number | string | null;
  longitude: number | string | null;
  city?: string;
  address?: string;
  votes_count?: number;
  comments_count?: number;
  created_at: string;
  reporter_name?: string;
}

export function useReports(userRole?: string | null, enabled = true) {
  const { token } = useCitizenAuth();

  return useQuery({
    queryKey: ["reports", userRole, token ? "citizen-auth" : "public"],
    enabled,
    queryFn: async (): Promise<Report[]> => {
      const suffix = userRole === "super_admin" ? "" : "?status=confirmed";
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await fetch(`${API_BASE}/reports${suffix}`, { method: "GET", headers });

      if (!response.ok) throw new Error("Failed to fetch reports");

      const data: ReportRow[] = await response.json();
      return data.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description ?? "",
        category: r.category as ReportCategory,
        status: r.status as ReportStatus,
        imageUrl: r.image_url ? `${API_BASE}/${r.image_url.replace(/^\//, "")}` : undefined,
        audioUrl: r.audio_url ? `${API_BASE}/${r.audio_url.replace(/^\//, "")}` : undefined,
        latitude: Number(r.latitude),
        longitude: Number(r.longitude),
        city: r.city ?? "",
        address: r.address ?? "",
        votesCount: r.votes_count ?? 0,
        commentsCount: r.comments_count ?? 0,
        createdAt: r.created_at,
        reporterName: r.reporter_name ?? "Anonyme",
      }));
    },
  });
}
