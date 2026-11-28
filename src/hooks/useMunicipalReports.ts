import { useState, useEffect } from "react";
import { api } from "@/integrations/api/client";
import { useCitizenAuth } from "./useCitizenAuth";
import type { Report, ReportStatus } from "@/types/report";

/**
 * Hook personnalisé pour charger les signalements de l'Admin Municipal
 * Filtre automatiquement par ville et statuts confirmed/resolved
 */
export function useMunicipalReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { token } = useCitizenAuth();

  // Récupérer les signalements de la ville de l'admin municipal
  const fetchReports = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // 🔐 Appel sécurisé au nouvel endpoint /dashboard/reports
      // Le backend filtre automatiquement par ville du municipal_admin
      // et retourne uniquement confirmed/in_progress/resolved
      const data = await api.getDashboardReports(token);
      setReports(data);
      setError(null);
      console.log('✅ Dashboard reports chargés:', data.length);
    } catch (err: any) {
      setError(err.message || "Erreur lors du chargement");
      console.error("❌ Erreur useMunicipalReports:", err);
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour le statut d'un signalement
  const updateStatus = async (reportId: string, newStatus: ReportStatus) => {
    if (!token) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      await api.updateReportStatus(token, reportId, newStatus);
      
      // Mettre à jour localement après succès
      setReports(prevReports =>
        prevReports.map(report =>
          report.id === reportId
            ? { ...report, status: newStatus }
            : report
        )
      );
    } catch (err: any) {
      console.error("Erreur mise à jour statut:", err);
      throw err;
    }
  };

  // 🔒 Prendre en charge un signalement (bloque les autres admins)
  const claimReport = async (reportId: string) => {
    if (!token) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      await api.claimReport(token, reportId);
      
      // Mettre à jour localement: assigner et passer en cours
      setReports(prevReports =>
        prevReports.map(report =>
          report.id === reportId
            ? { ...report, status: 'in_progress' as ReportStatus }
            : report
        )
      );
    } catch (err: any) {
      console.error("Erreur prise en charge:", err);
      throw err;
    }
  };

  useEffect(() => {
    fetchReports();
  }, [token]);

  return {
    reports,
    loading,
    error,
    refetch: fetchReports,
    updateStatus,
    claimReport,
  };
}
