import { useState, useEffect } from "react";
import { api } from "@/integrations/api/client";
import { useCitizenAuth } from "./useCitizenAuth";
import type { Report } from "@/types/report";

export function useReportsBackend() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Extraire le token du hook d'authentification citoyen
  const { token } = useCitizenAuth();

  // Récupérer tous les rapports (avec token si disponible)
  const fetchReports = async () => {
    try {
      setLoading(true);
      
      // Utiliser l'API client avec le token si disponible
      const data = await api.getReports();
      setReports(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  // Créer un rapport (avec token d'authentification)
  const createReport = async (formData: FormData): Promise<Report> => {
    try {
      // Utiliser le token du hook useCitizenAuth
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      const reportData = await api.createReport(token, formData);
      return reportData.report;
    } catch (err: any) {
      console.error('Erreur création signalement:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return {
    reports,
    loading,
    error,
    refetch: fetchReports,
    createReport,
  };
}
