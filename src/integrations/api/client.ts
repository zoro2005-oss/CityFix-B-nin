// Client API pour le backend MySQL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// ============================================================
// NORMALISATION AUTOMATIQUE snake_case → camelCase
// ============================================================

/**
 * Convertit récursivement tous les objets/arrays de snake_case vers camelCase
 * Ex: { rejection_reason: "...", created_at: "..." } 
 *    → { rejectionReason: "...", createdAt: "..." }
 */
export const normalizeKeys = (data: any): any => {
  // Si c'est un array, traiter chaque élément
  if (Array.isArray(data)) {
    return data.map(normalizeKeys);
  }

  // Si c'est un objet, convertir toutes les clés
  if (data !== null && typeof data === 'object') {
    return Object.keys(data).reduce((acc: any, key) => {
      // Convertir snake_case → camelCase
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      // Appliquer récursivement pour les objets imbriqués
      acc[camelKey] = normalizeKeys(data[key]);
      return acc;
    }, {});
  }

  // Si c'est une valeur primitive (string, number, boolean, null), la retourner telle quelle
  return data;
};

/**
 * Normalise les dates après la conversion des clés
 * S'assure que createdAt, updatedAt, etc. sont des ISO strings valides
 */
export const normalizeDates = (data: any): any => {
  const normalized = normalizeKeys(data);
  
  // DEBUG: Vérifier la conversion pour les signalements rejetés
  if (Array.isArray(normalized)) {
    const rejectedSample = normalized.find((item: any) => item.status === 'rejected');
    if (rejectedSample) {
      console.log('✅ Normalisation API - Signalement rejeté:', {
        avant: { status: 'rejected', rejection_reason: 'existe dans DB' },
        apres: {
          status: rejectedSample.status,
          rejectionReason: rejectedSample.rejectionReason,
        }
      });
    }
  }
  
  const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');

  const fixFileUrls = (item: any) => ({
    ...item,
    createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString(),
    imageUrl: item.imageUrl ? `${BASE_URL}/${item.imageUrl.replace(/^\//, '')}` : undefined,
    audioUrl: item.audioUrl ? `${BASE_URL}/${item.audioUrl.replace(/^\//, '')}` : undefined,
  });

  if (Array.isArray(normalized)) {
    return normalized.map(fixFileUrls);
  }

  if (normalized && normalized.createdAt) {
    return fixFileUrls(normalized);
  }
  
  return normalized;
};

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

    const data = await response.json();
    const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');
    return {
      ...data,
      imageUrl: data.image_url ? `${BASE_URL}/${data.image_url.replace(/^\//, '')}` : undefined,
      audioUrl: data.audio_url ? `${BASE_URL}/${data.audio_url.replace(/^\//, '')}` : undefined,
    };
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

    const data = await response.json();
    const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');
    return {
      ...data,
      imageUrl: data.image_url ? `${BASE_URL}/${data.image_url.replace(/^\//, '')}` : undefined,
      audioUrl: data.audio_url ? `${BASE_URL}/${data.audio_url.replace(/^\//, '')}` : undefined,
    };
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

    const data = await response.json();
    const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');
    return {
      ...data,
      imageUrl: data.image_url ? `${BASE_URL}/${data.image_url.replace(/^\//, '')}` : undefined,
      audioUrl: data.audio_url ? `${BASE_URL}/${data.audio_url.replace(/^\//, '')}` : undefined,
      assignedTo: data.assigned_to ?? data.assignedTo ?? null,
      claimedBy: data.claimed_by ?? data.claimedBy ?? null,
    };
  },

  async updateProfile(token: string, profileData: {
    full_name: string;
    phone: string;
    city: string;
    avatar_url: string;
  }) {
    const response = await fetch(`${API_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(profileData)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Update failed');
    }

    return await response.json();
  },

  async changePassword(token: string, currentPassword: string, newPassword: string) {
    const response = await fetch(`${API_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ currentPassword, newPassword })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Impossible de modifier le mot de passe');
    }

    return data;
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
    return normalizeDates(data);
  },

  async getReport(id: string) {
    const response = await fetch(`${API_URL}/reports/${id}`);

    if (!response.ok) {
      throw new Error('Report not found');
    }

    const result = await response.json();
    const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');
    return {
      ...result,
      imageUrl: result.image_url ? `${BASE_URL}/${result.image_url.replace(/^\//, '')}` : undefined,
      audioUrl: result.audio_url ? `${BASE_URL}/${result.audio_url.replace(/^\//, '')}` : undefined,
      assignedTo: result.assigned_to ?? null,
      rejectionReason: result.rejection_reason ?? null,
      citizenConfirmed: result.citizen_confirmed ?? null,
    };
  },

  // Récupérer les signalements de l'utilisateur connecté (tous statuts)
  async getMyReports(token: string) {
    console.log('API getMyReports: Appel avec token:', token.substring(0, 20) + '...');
    
    const response = await fetch(`${API_URL}/reports/my-reports`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('API getMyReports: Réponse status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API getMyReports: Erreur:', errorText);
      throw new Error(`Failed to get my reports (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    console.log('API getMyReports: Données reçues:', data.length, 'signalements');
    
    return normalizeDates(data);
  },

  // 🔐 Récupérer les signalements du dashboard municipal admin
  // Filtre automatiquement par ville et statuts validés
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
    
    // Extraire le tableau reports depuis la réponse
    // Le backend retourne { success, count, city, reports: [...] }
    const reportsArray = Array.isArray(data) ? data : (data.reports || []);
    
    console.log('🔐 API getDashboardReports: Données reçues:', reportsArray.length, 'signalements');
    
    const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');

    return reportsArray.map((item: any) => ({
      ...item,
      createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString(),
      imageUrl: item.imageUrl ? `${BASE_URL}/${item.imageUrl.replace(/^\//, '')}` : undefined,
      audioUrl: item.audioUrl ? `${BASE_URL}/${item.audioUrl.replace(/^\//, '')}` : undefined,
    }));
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

  async updateReportStatus(token: string, reportId: string, status: string, raisonRejet?: string) {
    const response = await fetch(`${API_URL}/admin/reports/${reportId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status, ...(raisonRejet ? { raisonRejet } : {}) })
    });

    if (!response.ok) {
      const error = await response.json();
      const failure = new Error(error.error || 'Failed to update status') as Error & { code?: string };
      failure.code = error.code;
      throw failure;
    }

    return await response.json();
  },

  // 🔐 PRENDRE EN CHARGE UN SIGNALEMENT (Municipal Admin)
  async claimReport(token: string, reportId: string) {
    const response = await fetch(`${API_URL}/reports/${reportId}/claim`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Impossible de prendre en charge ce signalement');
    }

    return await response.json();
  },

  async getAdminStats(token: string) {
    const response = await fetch(`${API_URL}/admin/stats`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to get admin stats');
    }

    return await response.json();
  },

  async getUsers(token: string) {
    const response = await fetch(`${API_URL}/admin/users`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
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
