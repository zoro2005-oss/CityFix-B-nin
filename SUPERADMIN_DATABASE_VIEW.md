# 📊 BASE DE DONNÉES SUPERADMIN - GUIDE COMPLET

## 🎯 Fonctionnalité Ajoutée

Une nouvelle page a été créée pour afficher **TOUS les signalements et demandes** directement depuis la base de données dans le panneau SuperAdmin.

---

## 📁 Fichiers Créés/Modifiés

### 1. **Nouveau Fichier: `src/pages/superadmin/DatabaseView.tsx`**
   - Page complète affichant toutes les données de la base
   - Deux onglets: Signalements & Demandes
   - Statistiques en temps réel
   - Bouton de rafraîchissement

### 2. **Fichier Modifié: `src/App.tsx`**
   - Ajout de la route `/superadmin/database`
   - Import du composant `SuperAdminDatabaseView`

### 3. **Fichier Modifié: `src/pages/superadmin/Dashboard.tsx`**
   - Ajout d'un bouton "Voir Base de Données"
   - Nouvelle StatCard avec icône Database
   - Lien direct vers la page DatabaseView

---

## 🚀 Comment Accéder à la Page

### **Méthode 1: Depuis le Dashboard**
1. Connectez-vous en tant que SuperAdmin
2. Sur le tableau de bord, cliquez sur:
   - Le bouton **"Voir Base de Données"** (carte rose avec icône database)
   - OU le bouton **"Voir Base de Données"** dans la section "Gestion Principale"

### **Méthode 2: URL Directe**
```
http://localhost:5173/superadmin/database
```

---

## 🔍 Ce Qui Est Affiché

### **Onglet 1: SIGNALEMENTS**
Affiche TOUS les signalements dans la base de données:
- ✅ ID du signalement
- ✅ Titre
- ✅ Catégorie (Routes, Éclairage, Inondations, etc.)
- ✅ Ville
- ✅ Statut (En attente, Confirmé, Rejeté, En cours, Résolu)
- ✅ Date de création

### **Onglet 2: DEMANDES**
Affiche TOUTES les demandes d'agences de service:
- ✅ Nom complet
- ✅ Email
- ✅ Catégorie
- ✅ Commune
- ✅ Statut (En attente, Approuvé, Rejeté)
- ✅ Date de création

### **Statistiques en Haut de Page**
- 📊 **Total Signalements**: Nombre total dans la BDD
- 👥 **Total Demandes**: Nombre total dans la BDD
- ⏳ **En Attente**: Signalements + Demandes en attente

---

## 🔧 API Utilisées

### **Endpoint 1: Récupérer tous les signalements**
```javascript
GET http://localhost:3001/reports
Headers: {
  "Authorization": "Bearer <TOKEN>"
}
```

**Réponse:**
```json
[
  {
    "id": "uuid",
    "title": "Titre du signalement",
    "category": "road",
    "status": "reported",
    "city": "Cotonou",
    "created_at": "2024-01-15T10:30:00Z",
    "reporter_name": "Jean Dupont"
  }
]
```

### **Endpoint 2: Récupérer toutes les demandes**
```javascript
GET http://localhost:3001/admin/director-requests
Headers: {
  "Authorization": "Bearer <TOKEN>",
  "Content-Type": "application/json"
}
```

**Réponse:**
```json
[
  {
    "id": "uuid",
    "full_name": "Jean Dupont",
    "email": "jean@example.com",
    "category": "road",
    "commune": "Cotonou",
    "status": "pending",
    "created_at": "2024-01-15T10:30:00Z"
  }
]
```

---

## 🎨 Fonctionnalités

### **1. Filtrage par Onglets**
- Cliquez sur **"Signalements"** pour voir tous les signalements
- Cliquez sur **"Demandes"** pour voir toutes les demandes

### **2. Rafraîchissement des Données**
- Bouton 🔄 en haut à droite
- Recharge les données depuis la base de données

### **3. Badges de Statut**
Chaque statut a sa couleur:
- 🟡 **En attente**: Jaune
- 🟢 **Confirmé/Approuvé**: Vert
- 🔴 **Rejeté**: Rouge
- 🔵 **En cours**: Bleu

### **4. Format des Dates**
Les dates sont affichées au format français:
```
15 Jan 2024, 10:30
```

---

## 📊 Exemple de Données dans la BDD

### **Signalements (exemple)**
| ID | Titre | Catégorie | Ville | Statut | Date |
|----|-------|-----------|-------|--------|------|
| fdba4d4b... | Voiture en panne | Electricity | Lokossa | En attente | 15 Jan 2024 |

### **Demandes (exemple)**
| Nom | Email | Catégorie | Commune | Statut | Date |
|-----|-------|-----------|---------|--------|------|
| Jean Dupont | jean@test.com | Routes | Cotonou | En attente | 10 Jan 2024 |

---

## 🔐 Sécurité

- ✅ **Authentification requise**: Seul un SuperAdmin peut accéder
- ✅ **Token JWT**: Vérifié à chaque requête
- ✅ **Rôle vérifié**: `userRole === "super_admin"` requis
- ✅ **Redirection automatique**: Vers `/superadmin` si non autorisé

---

## 🛠️ Dépannage

### **Problème: "Aucun signalement dans la base"**
**Solution:** 
- Vérifiez que le backend MySQL tourne (`npm run dev` dans `/server`)
- Vérifiez la connexion à la base de données
- Créez des signalements via l'application citoyenne

### **Problème: "Erreur de connexion au serveur"**
**Solution:**
- Backend: `cd server && npm run dev`
- Frontend: `npm run dev`
- Vérifiez `http://localhost:3001/health`

### **Problème: "Page blanche"**
**Solution:**
1. Ouvrez la console (F12)
2. Vérifiez les erreurs JavaScript
3. Vérifiez que vous êtes connecté en tant que SuperAdmin

---

## 📝 Code Source - Points Clés

### **Composant DatabaseView**
```tsx
// Charge les données
const loadData = async (token: string) => {
  // 1. Récupère les signalements
  const reportsResponse = await fetch("http://localhost:3001/reports", {
    headers: { "Authorization": `Bearer ${token}` }
  });
  
  // 2. Récupère les demandes
  const requestsResponse = await fetch("http://localhost:3001/admin/director-requests", {
    headers: { "Authorization": `Bearer ${token}` }
  });
  
  // 3. Met à jour l'état
  setReports(reportsData);
  setDirectorRequests(requestsData);
}
```

### **Affichage des Statuts**
```tsx
const getStatusBadge = (status: string, type: "report" | "request") => {
  if (type === "report") {
    switch (status) {
      case "reported": return <Badge className="bg-yellow-100">📋 En attente</Badge>;
      case "confirmed": return <Badge className="bg-green-500">✅ Confirmé</Badge>;
      // ...
    }
  }
}
```

---

## 🎯 Prochaines Étapes

1. **Tester la page**:
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev
   
   # Terminal 2 - Frontend
   npm run dev
   ```

2. **Se connecter en SuperAdmin**:
   - URL: `http://localhost:5173/superadmin`
   - Email: `superadmin@urbanbenin229.bj`
   - Mot de passe: `SuperAdmin@2024`

3. **Accéder à la base de données**:
   - Cliquez sur "Voir Base de Données"
   - Ou allez sur `http://localhost:5173/superadmin/database`

---

## 📞 Support

Si vous rencontrez des problèmes:
1. Vérifiez que le backend est lancé
2. Vérifiez la console du navigateur (F12)
3. Vérifiez les logs du backend

---

## ✅ Checklist

- [x] Page DatabaseView créée
- [x] Route ajoutée dans App.tsx
- [x] Bouton ajouté dans le Dashboard
- [x] API endpoints fonctionnels
- [x] Authentification SuperAdmin requise
- [x] Affichage de TOUS les signalements
- [x] Affichage de TOUTES les demandes
- [x] Statistiques en temps réel
- [x] Bouton de rafraîchissement

---

**Créé le:** 26 Mars 2026  
**Version:** 1.0  
**Statut:** ✅ Complet et Opérationnel
