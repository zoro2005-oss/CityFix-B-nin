// Client API pour le backend MySQL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Fonction utilitaire pour normaliser les dates et convertir snake_case → camelCase
function normalizeReportDates(reports: any[]) {
  return reports.map(report => ({
    ...report,
    createdAt: report.created_at ? new Date(report.created_at).toISOString() : new Date().toISOString(),
    imageUrl: report.image_url,
    audioUrl: report.audio_url,
    votesCount: report.votes_count,
    commentsCount: report.comments_count,
    authorName: report.reporter_name || "Anonyme"
  }));
}

export const api = {
  // ============================================================
  // AUTHENTIFICATION
  // ============================================================
  
  async signup(email: string, password: string, full_name: string) {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, full_name })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signup failed');
    }

    return await response.json();
  },

  async signin(email: string, password: string) {
    const response = await fetch(`${API_URL}/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signin failed');
    }

    return await response.json();
  },

  // ============================================================
  // UTILISATEURS
  // ============================================================

  async getProfile(token: string) {
    const response = await fetch(`${API_URL}/users/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      throw new Error('Failed to get profile');
    }

    return await response.json();
  },

  async updateProfile(token: string, data: any) {
    const response = await fetch(`${API_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Update failed');
    }

    return await response.json();
  },

  // ============================================================
  // SIGNALEMENTS
  // ============================================================

  async createReport(token: string, data: any) {
    const response = await fetch(`${API_URL}/reports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create report');
    }

    return await response.json();
  },

  async getReports(filters?: { city?: string; category?: string; status?: string }) {
    let url = `${API_URL}/reports`;
    
    if (filters) {
      const params = new URLSearchParams();
      if (filters.city) params.append('city', filters.city);
      if (filters.category) params.append('category', filters.category);
      if (filters.status) params.append('status', filters.status);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
    }

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to get reports');
    }

    const data = await response.json();
    return normalizeReportDates(data);
  },

  async getReport(id: string) {
    const response = await fetch(`${API_URL}/reports/${id}`);

    if (!response.ok) {
      throw new Error('Report not found');
    }

    return await response.json();
  },

  async updateReport(token: string, id: string, data: any) {
    const response = await fetch(`${API_URL}/reports/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update report');
    }

    return await response.json();
  },

  // ============================================================
  // COMMENTAIRES
  // ============================================================

  async addComment(token: string, reportId: string, content: string) {
    const response = await fetch(`${API_URL}/reports/${reportId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ content })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add comment');
    }

    return await response.json();
  },

  async getComments(reportId: string) {
    const response = await fetch(`${API_URL}/reports/${reportId}/comments`);

    if (!response.ok) {
      throw new Error('Failed to get comments');
    }

    return await response.json();
  },

  // ============================================================
  // VOTES
  // ============================================================

  async addVote(token: string, reportId: string) {
    const response = await fetch(`${API_URL}/reports/${reportId}/vote`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add vote');
    }

    return await response.json();
  },

  async removeVote(token: string, reportId: string) {
    const response = await fetch(`${API_URL}/reports/${reportId}/vote`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to remove vote');
    }

    return await response.json();
  },

  // ============================================================
  // DIRIGEANTS
  // ============================================================

  async directorSignup(data: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    category: string;
    department: string;
    commune: string;
  }) {
    const response = await fetch(`${API_URL}/auth/director-signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Director signup failed');
    }

    return await response.json();
  },

  async getDirectorRequest(token: string) {
    const response = await fetch(`${API_URL}/users/director-request`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      throw new Error('Failed to get director request');
    }

    return await response.json();
  },

  // ============================================================
  // ADMIN
  // ============================================================

  async getDirectorRequests(token: string) {
    const response = await fetch(`${API_URL}/admin/director-requests`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get requests');
    }

    return await response.json();
  },

  async approveDirectorRequest(token: string, requestId: string) {
    const response = await fetch(`${API_URL}/admin/director-requests/${requestId}/approve`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to approve');
    }

    return await response.json();
  },

  async rejectDirectorRequest(token: string, requestId: string) {
    const response = await fetch(`${API_URL}/admin/director-requests/${requestId}/reject`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to reject');
    }

    return await response.json();
  },

  async updateReportStatus(token: string, reportId: string, status: string) {
    const response = await fetch(`${API_URL}/admin/reports/${reportId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update status');
    }

    return await response.json();
  },

  async getAdminStats(token: string) {
    const response = await fetch(`${API_URL}/admin/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      throw new Error('Failed to get admin stats');
    }

    return await response.json();
  },

  async getUsers(token: string) {
    const response = await fetch(`${API_URL}/admin/users`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      throw new Error('Failed to get users');
    }

    return await response.json();
  },

  async deactivateUser(token: string, userId: string) {
    const response = await fetch(`${API_URL}/admin/users/${userId}/deactivate`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to deactivate user');
    }

    return await response.json();
  }
};
