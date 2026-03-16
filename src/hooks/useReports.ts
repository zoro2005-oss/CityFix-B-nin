import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Report } from "@/types/report";

export function useReports() {
  return useQuery({
    queryKey: ["reports"],
    queryFn: async (): Promise<Report[]> => {
      const { data, error } = await supabase
        .from("reports")
        .select("*, profiles!reports_user_id_fkey(full_name, avatar_url)")
        .order("created_at", { ascending: false });

      if (error) {
        // Fallback: query without join if FK doesn't exist
        const { data: fallback, error: err2 } = await supabase
          .from("reports")
          .select("*")
          .order("created_at", { ascending: false });
        if (err2) throw err2;
        return (fallback ?? []).map((r) => mapReport(r, null));
      }

      return (data ?? []).map((r: any) => mapReport(r, r.profiles));
    },
  });
}

function mapReport(r: any, profile: any): Report {
  return {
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
    authorName: profile?.full_name ?? "Anonyme",
    authorAvatar: profile?.avatar_url ?? undefined,
  };
}

export function useReportStats() {
  return useQuery({
    queryKey: ["report-stats"],
    queryFn: async () => {
      const { count: total } = await supabase
        .from("reports")
        .select("*", { count: "exact", head: true });

      const { count: resolved } = await supabase
        .from("reports")
        .select("*", { count: "exact", head: true })
        .eq("status", "resolved");

      const { count: users } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });

      const { data: cities } = await supabase
        .from("reports")
        .select("city");

      const uniqueCities = new Set((cities ?? []).map((c) => c.city)).size;

      return {
        totalReports: total ?? 0,
        resolvedReports: resolved ?? 0,
        activeUsers: users ?? 0,
        cities: uniqueCities || 0,
      };
    },
  });
}
