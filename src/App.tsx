import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuthBackend";
import Index from "./pages/Index";
import Signaler from "./pages/Signaler";
import Carte from "./pages/Carte";
import Dashboard from "./pages/Dashboard";
import Connexion from "./pages/Connexion";
import ReportDetail from "./pages/ReportDetail";
import Signalements from "./pages/Signalements";
import MesSignalements from "./pages/dashboard/MesSignalements";
import MonSignalementDetail from "./pages/dashboard/MonSignalementDetail";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/signaler" element={<Signaler />} />
            <Route path="/carte" element={<Carte />} />
            <Route path="/signalements" element={<Signalements />} />
            <Route path="/mes-signalements" element={<MesSignalements />} />
            <Route path="/mes-signalements/:id" element={<MonSignalementDetail />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/connexion" element={<Connexion />} />
            <Route path="/signalements/:id" element={<ReportDetail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
