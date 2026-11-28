import { useComments } from "@/hooks/useComments";
import { CommentItem } from "./CommentItem";
import { CommentForm } from "./CommentForm";
import { Separator } from "@/components/ui/separator";
import { Loader2, MessageCircle } from "lucide-react";

export function CommentsList({ reportId }: { reportId: string }) {
  const { comments, isLoading, addComment, deleteComment, isAdding } =
    useComments(reportId);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-1 font-display text-xl font-semibold flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Discussion ({comments.length})
        </h3>
        <p className="text-sm text-muted-foreground">
          Partagez vos informations et posez vos questions
        </p>
      </div>

      <CommentForm onSubmit={addComment} isLoading={isAdding} />

      <Separator />

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : comments.length === 0 ? (
        <div className="rounded-lg border bg-muted/50 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun commentaire pour le moment. Soyez le premier à commenter !
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onDelete={deleteComment}
            />
          ))}
        </div>
      )}
    </div>
  );
}
