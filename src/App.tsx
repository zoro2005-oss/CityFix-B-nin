import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";

import { CitizenAuthProvider } from "@/hooks/useCitizenAuth";
import { SuperAdminAuthProvider } from "@/hooks/useSuperAdminAuth";
import { MunicipalAuthProvider } from "@/hooks/useMunicipalAuth";
import { MobileMenuProvider } from "@/contexts/MobileMenuContext";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { SplashScreen } from "@/components/layout/SplashScreen";
import MunicipalRoute from "@/components/guards/MunicipalRoute";
import { MunicipalLayout } from "@/components/layout/MunicipalLayout";

import Index from "./pages/Index";
import Signaler from "./pages/Signaler";
import Carte from "./pages/Carte";
import Signalements from "./pages/Signalements";
import MesSignalements from "./pages/dashboard/MesSignalements";
import MonSignalementDetail from "./pages/dashboard/MonSignalementDetail";
import Dashboard from "./pages/Dashboard";
import Connexion from "./pages/Connexion";
import ReportDetail from "./pages/ReportDetail";
import DashboardMunicipalAdmin from "./pages/dashboard/municipal/Dashboard";
import SignalementDetail from "./pages/dashboard/municipal/SignalementDetail";
import MunicipalSignalements from "./pages/dashboard/municipal/Signalements";
import MunicipalProfil from "./pages/dashboard/municipal/Profil";
import MunicipalParametres from "./pages/dashboard/municipal/Parametres";
import MunicipalAideSupport from "./pages/dashboard/municipal/AideSupport";
import SignalementsZone from "./pages/dashboard/SignalementsZone";
import MunicipalLogin from "./pages/municipal/Login";
import NotFound from "./pages/NotFound";
import { ConditionsUtilisation, Confidentialite, MentionsLegales } from "./pages/Legal";
import { CookieBanner } from "./components/cookies/CookieBanner";
import { Analytics } from "./components/analytics/Analytics";

import SuperAdminLogin from "./pages/superadmin/Login";
import SuperAdminDashboard from "./pages/superadmin/Dashboard";
import SuperAdminSignalements from "./pages/superadmin/Signalements";
import SuperAdminAgences from "./pages/superadmin/Directeurs";
import SuperAdminUtilisateurs from "./pages/superadmin/Utilisateurs";
import SuperAdminStatistiques from "./pages/superadmin/Statistiques";
import SuperAdminCitoyens from "./pages/superadmin/Citoyens";
import SuperAdminMunicipalAdmins from "./pages/superadmin/MunicipalAdmins";
import SuperAdminSignalementDetail from "./pages/superadmin/SignalementDetail";
import SuperAdminAgenceDetail from "./pages/superadmin/DirecteurDetail";
import SuperAdminParametres from "./pages/superadmin/Parametres";
import SuperAdminDatabaseView from "./pages/superadmin/DatabaseView";

function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const mainScroll = document.querySelector("main")?.scrollTop ?? 0;
      setVisible(window.scrollY > 300 || mainScroll > 300);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    document.addEventListener("scroll", updateVisibility, { passive: true, capture: true });

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      document.removeEventListener("scroll", updateVisibility, { capture: true });
    };
  }, []);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";

    window.scrollTo({ top: 0, behavior });
    document.querySelectorAll("main").forEach((element) => {
      if (element.scrollTop > 0) element.scrollTo({ top: 0, behavior });
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          aria-label="Retour en haut"
          title="Retour en haut"
          initial={{ opacity: 0, scale: 0.8, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 8 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-20 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_32px_rgba(255,104,55,0.35)] transition-colors hover:bg-primary/90 md:bottom-6 md:right-6"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

function ReportDetailRoute() {
  const location = useLocation();
  const fromMunicipal = Boolean((location.state as { municipalShell?: boolean } | null)?.municipalShell);

  if (!fromMunicipal) return <ReportDetail />;

  return (
    <MunicipalAuthProvider>
      <MunicipalLayout>
        <ReportDetail withLayout={false} />
      </MunicipalLayout>
    </MunicipalAuthProvider>
  );
}

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <SplashScreen />

          {/* UN SEUL bloc Routes racine */}
          <div className="cf-page-sections">
        <Routes>

          {/* ══════════════════════════════════════════
              ROUTES SUPER ADMIN — UN SEUL PROVIDER
              Provider: SuperAdminAuthProvider
              Ne connaît pas le site citoyen
          ══════════════════════════════════════════ */}
          
          <Route path="/superadmin/*" element={
            <SuperAdminAuthProvider>
              <Routes>
                <Route path="" element={<SuperAdminLogin />} />
                <Route path="login" element={<SuperAdminLogin />} />
                <Route path="dashboard" element={<SuperAdminDashboard />} />
                <Route path="signalements" element={<SuperAdminSignalements />} />
                <Route path="signalements/:id" element={<SuperAdminSignalementDetail />} />
                <Route path="agences" element={<SuperAdminAgences />} />
                <Route path="agences/:id" element={<SuperAdminAgenceDetail />} />
                <Route path="directeurs" element={<SuperAdminAgences />} />
                  <Route path="utilisateurs" element={<SuperAdminUtilisateurs />} />
                  <Route path="citoyens" element={<SuperAdminCitoyens />} />
                  <Route path="municipal-admins" element={<SuperAdminMunicipalAdmins />} />
                  <Route path="statistiques" element={<SuperAdminStatistiques />} />
                <Route path="parametres" element={<SuperAdminParametres />} />
                <Route path="database" element={<SuperAdminDatabaseView />} />
              </Routes>
            </SuperAdminAuthProvider>
          } />

          <Route path="/municipal/*" element={
            <MobileMenuProvider>
              <MunicipalAuthProvider>
                <Routes>
                  <Route path="login" element={<MunicipalLogin />} />
                  <Route element={<MunicipalRoute />}>
                    <Route path="" element={<Navigate to="/municipal/dashboard" replace />} />
                    <Route path="dashboard" element={
                      <MunicipalLayout>
                        <DashboardMunicipalAdmin />
                      </MunicipalLayout>
                    } />
                    <Route path="zone" element={
                      <MunicipalLayout>
                        <SignalementsZone />
                      </MunicipalLayout>
                    } />
                    <Route path="signalements" element={
                      <MunicipalLayout>
                        <MunicipalSignalements />
                      </MunicipalLayout>
                    } />
                    <Route path="signalements/:id" element={
                      <MunicipalLayout>
                        <SignalementDetail />
                      </MunicipalLayout>
                    } />
                    <Route path="liste-signalements" element={
                      <MunicipalLayout>
                        <CitizenAuthProvider>
                          <Signalements showLayout={false} readOnly municipalShell />
                        </CitizenAuthProvider>
                      </MunicipalLayout>
                    } />
                    <Route path="profil" element={
                      <MunicipalLayout>
                        <MunicipalProfil />
                      </MunicipalLayout>
                    } />
                    <Route path="parametres" element={
                      <MunicipalLayout>
                        <MunicipalParametres />
                      </MunicipalLayout>
                    } />
                    <Route path="aide" element={
                      <MunicipalLayout>
                        <MunicipalAideSupport />
                      </MunicipalLayout>
                    } />
                  </Route>
                  <Route path="*" element={<Navigate to="/municipal/dashboard" replace />} />
                </Routes>
              </MunicipalAuthProvider>
            </MobileMenuProvider>
          } />

          {/* ══════════════════════════════════════════
              ROUTES CITOYENS — déclarées EN DERNIER
              Provider: CitizenAuthProvider
              Ne connaît pas l'espace admin
              /* capte tout le reste
          ══════════════════════════════════════════ */}
          <Route path="/*" element={
            <MobileMenuProvider>
              <CitizenAuthProvider>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/signaler" element={<Signaler />} />
                  <Route path="/carte" element={<Carte />} />
                  <Route path="/signalements" element={<Signalements />} />
                  <Route path="/signalements/:id" element={<ReportDetailRoute />} />
                  <Route path="/mes-signalements" element={<MesSignalements />} />
                  <Route path="/mes-signalements/:id" element={<MonSignalementDetail />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/dashboard/profil" element={<Dashboard initialTab="profile" />} />
                  <Route path="/dashboard/parametres" element={<Dashboard initialTab="settings" />} />
                  <Route path="/dashboard/aide" element={<Dashboard initialTab="help" />} />
                  <Route path="/connexion" element={<Connexion />} />
                  <Route path="/mentions-legales" element={<MentionsLegales />} />
                  <Route path="/confidentialite" element={<Confidentialite />} />
                  <Route path="/cgu" element={<ConditionsUtilisation />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </CitizenAuthProvider>
            </MobileMenuProvider>
          } />

          </Routes>
          </div>

          <BackToTop />
          <Analytics />
          <CookieBanner />
        </TooltipProvider>
      </ThemeProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
