import { useQuery } from "@tanstack/react-query";
import type { Report } from "@/types/report";
import { getAuthHeaders, fetchWithAuth } from "@/utils/api";

export function useReports(userRole?: string | null, enabled = true) {
  return useQuery({
    queryKey: ["reports", userRole],
    enabled,
    queryFn: async (): Promise<Report[]> => {
      try {
        const url = userRole === 'super_admin' 
          ? "http://localhost:3001/reports" 
          : "http://localhost:3001/reports?status=confirmed";
        const response = await fetchWithAuth(url, {
          method: "GET"
        });

        if (!response.ok) {
          throw new Error("Failed to fetch reports");
        }

        const data = await response.json();
        const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');
        
        return data.map((r: any) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          category: r.category,
          status: r.status,
          imageUrl: r.image_url ? `${BASE_URL}/${r.image_url.replace(/^\//, '')}` : undefined,
          audioUrl: r.audio_url ? `${BASE_URL}/${r.audio_url.replace(/^\//, '')}` : undefined,
          latitude: Number(r.latitude),
          longitude: Number(r.longitude),
          city: r.city,
          address: r.address,
          votesCount: r.votes_count ?? 0,
          commentsCount: r.comments_count ?? 0,
          createdAt: r.created_at,
          reporterName: r.reporter_name ?? "Anonyme",
          authorAvatar: undefined,
        }));
      } catch (error) {
        console.error("Erreur dans useReports:", error);
        throw error;
      }
    },
  });
}

export function useReportStats() {
  return useQuery({
    queryKey: ["report-stats"],
    queryFn: async () => {
      const response = await fetchWithAuth("http://localhost:3001/admin/stats", {
        method: "GET"
      });

      if (!response.ok) {
        throw new Error("Failed to fetch stats");
      }

      return await response.json();
    },
  });
}
