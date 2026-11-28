import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { CitizenAuthProvider } from "@/hooks/useCitizenAuth";
import { SuperAdminAuthProvider } from "@/hooks/useSuperAdminAuth";
import { MobileMenuProvider } from "@/contexts/MobileMenuContext";

import Index from "./pages/Index";
import Signaler from "./pages/Signaler";
import Carte from "./pages/Carte";
import Signalements from "./pages/Signalements";
import MesSignalements from "./pages/dashboard/MesSignalements";
import MonSignalementDetail from "./pages/dashboard/MonSignalementDetail";
import Dashboard from "./pages/Dashboard";
import Connexion from "./pages/Connexion";
import ReportDetail from "./pages/ReportDetail";
import SignalementDetail from "./pages/dashboard/municipal/SignalementDetail";
import MunicipalSignalements from "./pages/dashboard/municipal/Signalements";
import SignalementsZone from "./pages/dashboard/SignalementsZone";
import NotFound from "./pages/NotFound";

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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>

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
                <Route path="statistiques" element={<SuperAdminStatistiques />} />
                <Route path="parametres" element={<SuperAdminParametres />} />
                <Route path="database" element={<SuperAdminDatabaseView />} />
              </Routes>
            </SuperAdminAuthProvider>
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
                  <Route path="/signalements/:id" element={<ReportDetail />} />
                  <Route path="/mes-signalements" element={<MesSignalements />} />
                  <Route path="/mes-signalements/:id" element={<MonSignalementDetail />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/dashboard/signalements" element={<MunicipalSignalements />} />
                  <Route path="/dashboard/signalements-zone" element={<Dashboard />} />
                  <Route path="/dashboard/signalement/:id" element={<Dashboard />} />
                  <Route path="/connexion" element={<Connexion />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </CitizenAuthProvider>
            </MobileMenuProvider>
          } />

        </Routes>
        </div>

      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
