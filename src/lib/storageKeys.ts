export const CITIZEN_STORAGE = {
  TOKEN: 'citizenToken',
  USER: 'citizenUser',
  PREFERENCES: 'citizenPreferences'
};

export const ADMIN_STORAGE = {
  TOKEN: 'adminToken',
  USER: 'adminUser',
  ROLE: 'adminRole',
  DASHBOARD_STATE: 'adminDashboardState'
};

// Helper functions
export function clearAllSessions() {
  Object.values(CITIZEN_STORAGE).forEach(key => localStorage.removeItem(key));
  Object.values(ADMIN_STORAGE).forEach(key => localStorage.removeItem(key));
}

export function hasCitizenSession(): boolean {
  return !!localStorage.getItem(CITIZEN_STORAGE.TOKEN);
}

export function hasAdminSession(): boolean {
  return !!localStorage.getItem(ADMIN_STORAGE.TOKEN);
}

export function canAccessAdmin(): boolean {
  const token = localStorage.getItem(ADMIN_STORAGE.TOKEN);
  const role = localStorage.getItem(ADMIN_STORAGE.ROLE);
  return token && (role === 'super_admin' || role === 'municipal_admin');
}

export function getActiveRole(): string | null {
  return localStorage.getItem(ADMIN_STORAGE.ROLE);
}
