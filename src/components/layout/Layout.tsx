import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { PublicBottomNav } from "./PublicBottomNav";
import { MunicipalBottomNav } from "./MunicipalBottomNav";
import { PublicMobileMenuSheet } from "@/components/dashboard/PublicMobileMenuSheet";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

interface LayoutProps {
  children: ReactNode;
  municipalActiveTab?: 'overview' | 'zone' | 'reports' | 'profile';
  municipalOnTabChange?: (tab: 'overview' | 'zone' | 'reports' | 'profile') => void;
}

export function Layout({ children, municipalActiveTab = 'overview', municipalOnTabChange }: LayoutProps) {
  const { user } = useCitizenAuth();
  const isMunicipalAdmin = user?.role === 'municipal_admin';

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <Footer />
      
      {isMunicipalAdmin ? (
        <>
          <MunicipalBottomNav 
            activeTab={municipalActiveTab as 'overview' | 'zone' | 'reports' | 'profile'}
            onTabChange={municipalOnTabChange || (() => {})}
          />
          {/* MunicipalMobileMenuSheet est rendu depuis Dashboard car elle a besoin de props spécifiques */}
        </>
      ) : (
        <>
          <PublicBottomNav />
          <PublicMobileMenuSheet />
        </>
      )}
    </div>
  );
}
