import { useState, useEffect } from "react";
import { api } from "@/integrations/api/client";
import type { Report } from "@/types/report";

export function useReportsBackend() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Récupérer tous les rapports
  const fetchReports = async () => {
    try {
      setLoading(true);
      const data = await api.getReports();
      setReports(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  // Créer un rapport
  const createReport = async (formData: FormData): Promise<Report> => {
    try {
      // Obtenir le token depuis le cookie ou localStorage
      const response = await fetch('http://localhost:3001/users/profile', {
        credentials: 'include',
      });
      
      let token = '';
      if (response.ok) {
        // Utilisateur connecté via cookies
        token = 'cookie-auth';
      } else {
        // Fallback: vérifier localStorage pour Supabase
        const supabaseSession = localStorage.getItem('sb-awuegghwatkqkeqmbhqt-auth-token');
        if (supabaseSession) {
          token = JSON.parse(supabaseSession).access_token;
        }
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
