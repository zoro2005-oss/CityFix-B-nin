import { Routes, Route, Navigate } from "react-router-dom";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import SuperAdminLogin from "@/pages/superadmin/Login";

import SuperAdminDashboard from "@/pages/superadmin/Dashboard";
import SuperAdminSignalements from "@/pages/superadmin/Signalements";
import SuperAdminSignalementDetail from "@/pages/superadmin/SignalementDetail";
import SuperAdminAgences from "@/pages/superadmin/Directeurs";
import SuperAdminAgenceDetail from "@/pages/superadmin/DirecteurDetail";
import SuperAdminUtilisateurs from "@/pages/superadmin/Utilisateurs";
import SuperAdminCitoyens from "@/pages/superadmin/Citoyens";
import SuperAdminMunicipalAdmins from "@/pages/superadmin/MunicipalAdmins";
import SuperAdminStatistiques from "@/pages/superadmin/Statistiques";
import SuperAdminParametres from "@/pages/superadmin/Parametres";

export default function SuperAdminRoute() {
  const { isAuthenticated, loading } = useSuperAdminAuth();

  if (loading) return null;

  // Pas connecté → affiche login admin directement
  if (!isAuthenticated) return <SuperAdminLogin />;

  // Connecté → affiche les routes admin
  return (
    <Routes>
      <Route path="dashboard" element={<SuperAdminDashboard />} />
      <Route path="signalements" element={<SuperAdminSignalements />} />
      <Route path="signalements/:id" element={<SuperAdminSignalementDetail />} />
      <Route path="agences" element={<SuperAdminAgences />} />
      <Route path="agences/:id" element={<SuperAdminAgenceDetail />} />
      <Route path="utilisateurs" element={<SuperAdminUtilisateurs />} />
      <Route path="utilisateurs/citoyens" element={<SuperAdminCitoyens />} />
      <Route path="utilisateurs/municipal-admins" element={<SuperAdminMunicipalAdmins />} />
      <Route path="statistiques" element={<SuperAdminStatistiques />} />
      <Route path="parametres" element={<SuperAdminParametres />} />

      {/* Par défaut → redirige vers dashboard */}
      <Route path="*" element={<Navigate to="/superadmin/dashboard" replace />} />
    </Routes>
  );
}
