import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { Send } from "lucide-react";

export function CommentForm({
  onSubmit,
  isLoading,
}: {
  onSubmit: (payload: { content: string; website: string }) => void;
  isLoading: boolean;
}) {
  const { user } = useCitizenAuth();
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim()) {
      onSubmit({ content: content.trim(), website });
      setContent("");
    }
  };

  if (!user) {
    return (
      <div className="rounded-lg border bg-muted/50 p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Connectez-vous pour participer à la discussion
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="pointer-events-none absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="comment-website">Ne pas remplir ce champ</label>
        <input
          id="comment-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Ajouter un commentaire..."
        maxLength={1000}
        className="min-h-[100px] resize-none"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {content.length}/1000 caractères
        </span>
        <Button type="submit" disabled={isLoading || !content.trim()} size="sm">
          <Send className="mr-2 h-4 w-4" />
          Publier
        </Button>
      </div>
    </form>
  );
}
