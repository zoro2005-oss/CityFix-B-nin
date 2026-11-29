import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Shield, type LucideIcon } from "lucide-react";
import { SuperAdminSidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminBottomNav } from "@/components/superadmin/SuperAdminBottomNav";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";

interface SuperAdminLayoutProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  eyebrow?: string;
  actions?: ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  children: ReactNode;
}

export function SuperAdminLayout({
  title,
  subtitle,
  icon: Icon = Shield,
  eyebrow = "Espace superadmin",
  actions,
  showBackButton = false,
  onBack,
  children,
}: SuperAdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { signOut } = useSuperAdminAuth();

  const handleLogout = () => {
    signOut();
    toast.success("Déconnexion réussie");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.08),transparent_35%),radial-gradient(circle_at_bottom_left,hsl(var(--info)/0.07),transparent_35%)]">
      <SuperAdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-h-screen flex-col sidebar:pl-[250px]">
        <SuperAdminHeader
          title={title}
          icon={<Icon className="h-5 w-5" aria-hidden="true" />}
          showBackButton={showBackButton}
          onBack={onBack}
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={handleLogout}
        />

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-28 pt-8 md:px-6 lg:px-8 sidebar:pb-12">
          <section className="relative mb-8 overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_14px_45px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] md:p-8">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
            <div className="absolute -bottom-24 -left-10 h-44 w-44 rounded-full bg-info/10 blur-3xl" aria-hidden="true" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
                  <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h1>
                  {subtitle && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
                </div>
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </div>
          </section>

          {children}
        </main>
      </div>

      <SuperAdminBottomNav />
    </div>
  );
}
