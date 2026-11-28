/**
 * 🔐 Utilitaire pour générer les headers d'authentification
 * Récupère le token depuis localStorage et l'inclut dans Authorization header
 */
export const getAuthHeaders = () => {
  const token = localStorage.getItem('admin_token') ||
                localStorage.getItem('superadmin_token') ||
                localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

/**
 * 🌐 Helper pour les fetch avec auth automatique
 */
export const fetchWithAuth = (url: string, options: RequestInit = {}) => {
  return fetch(url, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers as Record<string, string> || {})
    }
  });
};
