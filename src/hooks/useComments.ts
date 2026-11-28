import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCitizenAuth } from "./useCitizenAuth";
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
  const { token } = useCitizenAuth();
  const queryClient = useQueryClient();

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ["comments", reportId],
    queryFn: async (): Promise<Comment[]> => {
      const response = await fetch(`http://localhost:3001/reports/${reportId}/comments`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch comments");
      }

      const data = await response.json();
      return data.map((c: any) => ({
        id: c.id,
        content: c.content,
        created_at: c.created_at,
        user_id: c.user_id,
        is_admin_comment: c.is_admin_comment,
        author_name: c.full_name ?? c.author_name ?? "Anonyme",
        author_avatar: undefined,
      }));
    },
  });

  const addComment = useMutation({
    mutationFn: async (content: string) => {
      if (!token) throw new Error("Non connecté");
      
      // Validation côté client
      const validated = commentSchema.parse({ content });

      const response = await fetch(`http://localhost:3001/reports/${reportId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ content: validated.content }),
      });

      if (!response.ok) {
        throw new Error("Failed to add comment");
      }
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
      const response = await fetch(`http://localhost:3001/comments/${commentId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete comment");
      }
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
