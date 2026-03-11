import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuthBackend";
import { toast } from "sonner";
import { z } from "zod";

const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Le commentaire ne peut pas être vide")
    .max(1000, "Le commentaire ne peut pas dépasser 1000 caractères"),
});

export type Comment = {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  is_admin_comment: boolean;
  author_name: string;
  author_avatar?: string;
};

export function useComments(reportId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ["comments", reportId],
    queryFn: async (): Promise<Comment[]> => {
      const { data, error } = await supabase
        .from("comments")
        .select("*, profiles!comments_user_id_fkey(full_name, avatar_url)")
        .eq("report_id", reportId)
        .order("created_at", { ascending: true });

      if (error) {
        // Fallback sans le join si erreur
        const { data: fallback, error: err2 } = await supabase
          .from("comments")
          .select("*")
          .eq("report_id", reportId)
          .order("created_at", { ascending: true });
        if (err2) throw err2;
        return (fallback ?? []).map((c) => mapComment(c, null));
      }

      return (data ?? []).map((c: any) => mapComment(c, c.profiles));
    },
  });

  const addComment = useMutation({
    mutationFn: async (content: string) => {
      if (!user) throw new Error("Non connecté");
      
      // Validation côté client
      const validated = commentSchema.parse({ content });

      const { error } = await supabase.from("comments").insert({
        content: validated.content,
        report_id: reportId,
        user_id: user.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", reportId] });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      toast.success("Commentaire ajouté");
    },
    onError: (error: any) => {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error("Erreur lors de l'ajout du commentaire");
      }
    },
  });

  const deleteComment = useMutation({
    mutationFn: async (commentId: string) => {
      const { error } = await supabase
        .from("comments")
        .delete()
        .eq("id", commentId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", reportId] });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      toast.success("Commentaire supprimé");
    },
    onError: () => toast.error("Erreur lors de la suppression"),
  });

  return {
    comments,
    isLoading,
    addComment: addComment.mutate,
    deleteComment: deleteComment.mutate,
    isAdding: addComment.isPending,
  };
}

function mapComment(c: any, profile: any): Comment {
  return {
    id: c.id,
    content: c.content,
    created_at: c.created_at,
    user_id: c.user_id,
    is_admin_comment: c.is_admin_comment,
    author_name: profile?.full_name ?? "Anonyme",
    author_avatar: profile?.avatar_url ?? undefined,
  };
}
