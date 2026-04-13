import { useQuery } from "@tanstack/react-query";
import type { Report } from "@/types/report";

export function useReports() {
  return useQuery({
    queryKey: ["reports"],
    queryFn: async (): Promise<Report[]> => {
      try {
        const token = localStorage.getItem("authToken");
        
        const response = await fetch("http://localhost:3001/reports", {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch reports");
        }

        const data = await response.json();
        
        return data.map((r: any) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          category: r.category,
          status: r.status,
          imageUrl: r.image_url ?? undefined,
          audioUrl: r.audio_url ?? undefined,
          latitude: Number(r.latitude),
          longitude: Number(r.longitude),
          city: r.city,
          address: r.address,
          votes: r.votes_count ?? 0,
          commentsCount: r.comments_count ?? 0,
          createdAt: r.created_at,
          authorName: r.reporter_name ?? "Anonyme",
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
      const token = localStorage.getItem("authToken");
      
      const response = await fetch("http://localhost:3001/admin/stats", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch stats");
      }

      return await response.json();
    },
  });
}
