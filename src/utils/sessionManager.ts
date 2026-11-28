import { CITIZEN_STORAGE, ADMIN_STORAGE } from '../lib/storageKeys.js';

export class SessionManager {
  // Vérifier si deux sessions sont actives en même temps
  static hasConflictingSessions(): boolean {
    return this.hasCitizenSession() && this.hasAdminSession();
  }

  static hasCitizenSession(): boolean {
    return !!localStorage.getItem(CITIZEN_STORAGE.TOKEN);
  }

  static hasAdminSession(): boolean {
    return !!localStorage.getItem(ADMIN_STORAGE.TOKEN);
  }

  // Déconnecter une session spécifique
  static logoutCitizen() {
    Object.values(CITIZEN_STORAGE).forEach((key: string) => 
      localStorage.removeItem(key)
    );
  }

  static logoutAdmin() {
    Object.values(ADMIN_STORAGE).forEach((key: string) => 
      localStorage.removeItem(key)
    );
  }

  // Déconnecter tout
  static logoutAll() {
    this.logoutCitizen();
    this.logoutAdmin();
  }

  // Obtenir toutes les sessions actives
  static getActiveSessions() {
    const sessions: Array<{ type: string; user?: any; role?: string }> = [];
    
    if (this.hasCitizenSession()) {
      const userStr = localStorage.getItem(CITIZEN_STORAGE.USER);
      sessions.push({
        type: 'citizen',
        user: userStr ? JSON.parse(userStr) : null
      });
    }
    
    if (this.hasAdminSession()) {
      const userStr = localStorage.getItem(ADMIN_STORAGE.USER);
      const role = localStorage.getItem(ADMIN_STORAGE.ROLE);
      sessions.push({
        type: 'admin',
        user: userStr ? JSON.parse(userStr) : null,
        role: role || undefined
      });
    }
    
    return sessions;
  }

  // Obtenir le token actuel selon le contexte
  static getCurrentToken(): string | null {
    // Priorité à admin si connecté
    const adminToken = localStorage.getItem(ADMIN_STORAGE.TOKEN);
    if (adminToken) {
      return adminToken;
    }
    
    // Sinon retourne citizen
    return localStorage.getItem(CITIZEN_STORAGE.TOKEN);
  }
}
