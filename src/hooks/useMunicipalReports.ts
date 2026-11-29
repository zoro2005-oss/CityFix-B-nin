import { useCallback, useEffect, useState } from "react";
import { api } from "@/integrations/api/client";
import { useMunicipalAuth } from "./useMunicipalAuth";
import type { Report, ReportStatus } from "@/types/report";

export function useMunicipalReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { token, municipal } = useMunicipalAuth();

  const fetchReports = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await api.getDashboardReports(token);
      setReports(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  }, [token]);

  const updateStatus = async (reportId: string, newStatus: ReportStatus) => {
    if (!token) throw new Error("Token d'authentification manquant");

    await api.updateReportStatus(token, reportId, newStatus);
    setReports((current) =>
      current.map((report) =>
        report.id === reportId
          ? {
              ...report,
              status: newStatus,
              claimedBy: newStatus === "in_progress" ? municipal?.id ?? null : report.claimedBy,
            }
          : report
      )
    );
  };

  const claimReport = async (reportId: string) => {
    if (!token) throw new Error("Token d'authentification manquant");

    await api.claimReport(token, reportId);
    setReports((current) =>
      current.map((report) =>
        report.id === reportId ? { ...report, status: "in_progress" as ReportStatus } : report
      )
    );
  };

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  return { reports, loading, error, refetch: fetchReports, updateStatus, claimReport };
}
