import { ReactNode } from "react";
import { Topbar } from "./Topbar";
import type { SidebarNavItem } from "./Sidebar";
import { Footer } from "./Footer";
import { PublicBottomNav } from "./PublicBottomNav";
import { MunicipalBottomNav } from "./MunicipalBottomNav";
import { PublicMobileMenuSheet } from "@/components/dashboard/PublicMobileMenuSheet";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

interface LayoutProps {
  children: ReactNode;
  municipalActiveTab?: 'overview' | 'zone' | 'reports' | 'profile';
  municipalOnTabChange?: (tab: 'overview' | 'zone' | 'reports' | 'profile') => void;
  sidebarItems?: SidebarNavItem[];
}

export function Layout({ children, municipalActiveTab, municipalOnTabChange }: LayoutProps) {
  const { user } = useCitizenAuth();
  const isMunicipalAdmin = user?.role === 'municipal_admin';

  return (
    <div className="min-h-screen">
      <Topbar />

      <div className="flex min-h-screen flex-col">
        <main className="flex-1 pb-24 md:pb-0">{children}</main>
        <Footer />
      </div>

      {isMunicipalAdmin ? (
        <MunicipalBottomNav
          activeTab={(municipalActiveTab ?? 'overview') as 'overview' | 'zone' | 'reports'}
          onTabChange={(tab) => municipalOnTabChange?.(tab)}
        />
      ) : (
        <>
          <PublicBottomNav />
          <PublicMobileMenuSheet />
        </>
      )}
    </div>
  );
}
