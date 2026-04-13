import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCitizenAuth } from "./useCitizenAuth";
import { toast } from "sonner";

export function useVote(reportId: string) {
  const { user } = useCitizenAuth();
  const queryClient = useQueryClient();

  const { data: hasVoted = false } = useQuery({
    queryKey: ["vote", reportId, user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { count } = await supabase
        .from("votes")
        .select("*", { count: "exact", head: true })
        .eq("report_id", reportId)
        .eq("user_id", user!.id);
      return (count ?? 0) > 0;
    },
  });

  const toggle = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Non connecté");
      if (hasVoted) {
        const { error } = await supabase
          .from("votes")
          .delete()
          .eq("report_id", reportId)
          .eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("votes")
          .insert({ report_id: reportId, user_id: user.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vote", reportId] });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      queryClient.invalidateQueries({ queryKey: ["report-stats"] });
    },
    onError: () => toast.error("Erreur lors du vote"),
  });

  return { hasVoted, toggleVote: toggle.mutate, isLoading: toggle.isPending };
}
