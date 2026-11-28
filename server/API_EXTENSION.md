/**
 * 📊 EXTENSION API CLIENT POUR DASHBOARD MUNICIPAL
 * 
 * À ajouter à votre fichier client.ts existant
 * Ces fonctions utilisent les nouveaux endpoints modulaires
 */

export const dashboardAPI = {
  /**
   * Récupérer les signalements du dashboard
   * (Filtrés par ville de l'admin municipal)
   * 
   * @param token - JWT token Bearer
   * @returns Promise<Report[]>
   * 
   * Endpoint: GET /dashboard/reports
   */
  async getDashboardReports(token: string) {
    console.log('🔐 API getDashboardReports: Appel avec token:', token.substring(0, 20) + '...');
    
    const response = await fetch(`${API_URL}/dashboard/reports`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('🔐 API getDashboardReports: Réponse status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('🔐 API getDashboardReports: Erreur:', errorText);
      throw new Error(`Failed to get dashboard reports (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    console.log('🔐 API getDashboardReports: Données reçues:', data.count, 'signalements');
    
    // Extraire les rapports du wrapper
    const reports = data.reports || [];
    return normalizeDates(reports);
  },

  /**
   * Récupérer les statistiques du dashboard
   * 
   * @param token - JWT token Bearer
   * @returns Promise<Object> - { stats: {...}, total: number, city: string }
   * 
   * Endpoint: GET /dashboard/reports/stats
   */
  async getDashboardStats(token: string) {
    console.log('📊 API getDashboardStats: Appel');
    
    const response = await fetch(`${API_URL}/dashboard/reports/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('📊 API getDashboardStats: Erreur:', errorText);
      throw new Error(`Failed to get dashboard stats (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    console.log('📊 API getDashboardStats: Stats reçues:', data.stats);
    
    return data;
  },

  /**
   * Mettre à jour le statut d'un signalement via le dashboard
   * 
   * @param token - JWT token Bearer
   * @param reportId - ID du signalement
   * @param status - Nouveau statut (reported|pending|confirmed|in_progress|resolved|rejected)
   * @returns Promise<Object>
   * 
   * Endpoint: PUT /dashboard/reports/:id/status
   */
  async updateDashboardReportStatus(token: string, reportId: string, status: string) {
    console.log(`🔄 API updateDashboardReportStatus: ID=${reportId}, Status=${status}`);

    const validStatuses = ['reported', 'pending', 'confirmed', 'in_progress', 'resolved', 'rejected'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    const response = await fetch(`${API_URL}/dashboard/reports/${reportId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('❌ updateDashboardReportStatus: Erreur:', error);
      throw new Error(error.error || 'Failed to update report status');
    }

    const data = await response.json();
    console.log('✅ updateDashboardReportStatus: Succès');
    
    return data;
  },
};

/**
 * ===== GUIDE D'INTÉGRATION =====
 * 
 * 1. Importer dans votre fichier client.ts:
 *    import { dashboardAPI } from './dashboard-api.ts';
 * 
 * 2. Ajouter à l'export:
 *    export const api = {
 *      ...existingAPI,
 *      ...dashboardAPI
 *    }
 * 
 * 3. Utiliser dans les composants:
 *    const reports = await api.getDashboardReports(token);
 *    const stats = await api.getDashboardStats(token);
 *    await api.updateDashboardReportStatus(token, reportId, 'in_progress');
 */
