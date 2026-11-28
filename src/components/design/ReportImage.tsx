import { useState } from "react";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReportImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export function ReportImage({ src, alt, className }: ReportImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-accent via-primary/10 to-info/10",
          className,
        )}
        role="img"
        aria-label={`Aucune photo disponible pour ${alt}`}
      >
        <MapPin className="h-10 w-10 text-primary/50" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}
