import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: "blue" | "orange" | "green" | "red" | "purple" | "indigo" | "teal";
}

const colorClasses = {
  blue: "from-primary to-primary/90", // Jaune doré
  orange: "from-warning to-warning/90", // Orange/ambre
  green: "from-secondary to-secondary/90", // Vert
  red: "from-destructive to-destructive/90", // Rouge
  purple: "from-accent to-accent/90", // Orange/coral
  indigo: "from-info to-info/90", // Bleu
  teal: "from-success to-success/90", // Vert
};

export function StatCard({ title, value, icon: Icon, color }: StatCardProps) {
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-lg bg-gradient-to-br ${colorClasses[color]}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value.toLocaleString()}</div>
      </CardContent>
    </Card>
  );
}
