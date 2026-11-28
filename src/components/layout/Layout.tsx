import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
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
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const isMunicipalAdmin = user?.role === 'municipal_admin';

  return (
    <div className="min-h-screen">
      <Topbar />

      <div className="flex min-h-screen flex-col">
        <motion.main
          key={location.pathname}
          className="flex-1 pb-24 md:pb-0"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: "easeOut" }}
        >
          {children}
        </motion.main>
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
