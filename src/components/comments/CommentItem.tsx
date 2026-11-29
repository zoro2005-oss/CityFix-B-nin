import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import type { Comment } from "@/hooks/useComments";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

export function CommentItem({
  comment,
  onDelete,
}: {
  comment: Comment;
  onDelete: (id: string) => void;
}) {
  const { user } = useCitizenAuth();
  const canDelete = user?.id === comment.user_id;

  return (
    <div className="flex gap-3 rounded-lg border bg-card p-4">
      <Avatar className="h-10 w-10">
        <AvatarImage src={comment.author_avatar} alt={`Avatar de ${comment.author_name}`} />
        <AvatarFallback>{comment.author_name[0]?.toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="mb-1 flex items-center gap-2">
          <span className="font-semibold text-sm">{comment.author_name}</span>
          {comment.is_admin_comment && (
            <Badge variant="secondary" className="text-xs">
              Admin
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(comment.created_at), {
              addSuffix: true,
              locale: fr,
            })}
          </span>
        </div>
        <p className="text-sm whitespace-pre-wrap break-words">{comment.content}</p>
      </div>
      {canDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:text-destructive"
          onClick={() => onDelete(comment.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
