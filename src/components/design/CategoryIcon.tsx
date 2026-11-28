import { Building2, Car, Construction, Droplets, Lightbulb, Trash2, Waves, Zap, type LucideIcon } from "lucide-react";
import type { ReportCategory } from "@/types/report";

const categoryIcons: Record<ReportCategory, LucideIcon> = {
  road: Construction,
  lighting: Lightbulb,
  flood: Waves,
  waste: Trash2,
  traffic: Car,
  water: Droplets,
  electricity: Zap,
  infrastructure: Building2,
};

interface CategoryIconProps {
  category: ReportCategory | string;
  className?: string;
}

export function CategoryIcon({ category, className = "h-4 w-4" }: CategoryIconProps) {
  const Icon = categoryIcons[category as ReportCategory] ?? Construction;
  return <Icon className={className} aria-hidden="true" />;
}
