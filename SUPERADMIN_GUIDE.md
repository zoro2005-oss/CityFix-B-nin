# 👑 Super Admin - Portail d'Administration

## 🎯 Présentation

Le portail **Super Admin** est une section **totalement séparée et sécurisée** réservée à l'administrateur principal du système Urban Benin229.

---

## 🔐 Accès et Authentification

### **URL Spéciale**
```
http://localhost:8081/superadmin
```

**Cette URL affiche DIRECTEMENT :**
- Le formulaire de connexion Super Admin
- Design différent de la connexion normale
- Couleurs bleues et violettes (thème premium)

---

## 📋 Pages Disponibles

### **1. Login Super Admin** (`/superadmin`)
- ✅ Formulaire de connexion spécial
- ✅ Vérification du rôle `super_admin`
- ✅ Redirection automatique vers le dashboard
- ✅ Protection contre les accès non autorisés

**Fichier :** `src/pages/superadmin/Login.tsx`

---

### **2. Dashboard Principal** (`/superadmin/dashboard`)
- 📊 Statistiques globales en temps réel
- 📈 7 cartes de statistiques :
  - Signalements totaux
  - En attente de confirmation
  - Confirmés
  - Rejetés
  - Utilisateurs actifs
  - Municipal Admins
  - Demandes Directeurs

**Actions rapides :**
- Gérer les signalements
- Voir les demandes directeurs
- Consulter les statistiques

**Fichier :** `src/pages/superadmin/Dashboard.tsx`

---

### **3. Gestion des Signalements** (`/superadmin/signalements`)
- 📋 Liste de TOUS les signalements
- 🔍 Filtres par statut :
  - 📋 En attente
  - ✅ Confirmés
  - 🔧 En cours
  - ✅ Résolus
  - ❌ Rejetés

**Actions possibles :**
- ✅ **Confirmer** un signalement (le rend officiel)
- ❌ **Rejeter** un signalement (ne sera pas publié)
- 👁️ **Voir les détails** d'un signalement

**Workflow :**
```
Citoyen → Signale problème
        ↓
Super Admin → Voit le signalement
        ↓
Super Admin → CONFIRME ou REJETTE
        ↓
Si confirmé → Visible par tous
Si rejeté → Archivé
```

**Fichier :** `src/pages/superadmin/Signalements.tsx`

---

### **4. Gestion des Directeurs** (`/superadmin/directeurs`)
- 📝 Liste des demandes `director_requests`
- 👤 Profil des demandeurs
- 🏛️ Catégorie et ville demandée

**Actions :**
- ✅ **Approuver** → Devient `municipal_admin`
- ❌ **Rejeter** → Demande refusée

**Exemple :**
```
Demandeur : Jean Dupont
Catégorie : 🗑️ Gestion des déchets
Ville : Cotonou
Statut : 📋 En attente
        ↓
Super Admin approuve
        ↓
Jean devient municipal_admin de Cotonou
```

**Fichier :** `src/pages/superadmin/Directeurs.tsx`

---

### **5. Statistiques Utilisateurs** (`/superadmin/utilisateurs`)
- 📊 Répartition des utilisateurs par rôle
- 📈 Graphiques visuels (barres de progression)
- 👥 Détails par catégorie :
  - Citoyens
  - Municipal Admins
  - Super Admins

**Fichier :** `src/pages/superadmin/Utilisateurs.tsx`

---

## 🛡️ Sécurité

### **Protection des Routes**

Chaque page Super Admin vérifie :
```typescript
const token = localStorage.getItem("authToken");
const role = localStorage.getItem("userRole");

if (!token || role !== "super_admin") {
  navigate("/superadmin"); // Redirige vers login
  return;
}
```

### **Rôle Requis**

Seuls les utilisateurs avec `role='super_admin'` dans la table `user_roles` peuvent accéder.

**Dans la base de données :**
```sql
SELECT * FROM user_roles WHERE role='super_admin';
-- Retourne les super admins autorisés
```

---

## 🎨 Design et Interface

### **Thème Visuel**
- 🎨 **Couleurs :** Bleu et Violet (premium)
- 🛡️ **Icône :** Bouclier (protection, autorité)
- ✨ **Effets :** Dégradés, ombres portées
- 📱 **Responsive :** Mobile et desktop

### **Différences avec Connexion Normale**

| Aspect | Connexion Normale | Super Admin |
|--------|------------------|-------------|
| URL | `/connexion` | `/superadmin` |
| Couleurs | Blanc/Vert | Bleu/Violet |
| Rôles acceptés | citizen, municipal_admin | super_admin UNIQUEMENT |
| Redirection | Dashboard normal | Dashboard Super Admin |

---

## 🔄 Workflow de Validation

### **Cycle de Vie d'un Signalement**

```
1. Citoyen soumet signalement
   Statut: "reported" (en attente)
   
2. Super Admin voit le signalement
   Peut: Confirmer ou Rejeter
   
3. Si confirmé:
   Statut: "confirmed" → "in_progress" → "resolved"
   Visible par tous
   
4. Si rejeté:
   Statut: "rejected"
   Archivé, non visible
```

### **Cycle de Vie d'un Directeur**

```
1. Utilisateur demande rôle municipal_admin
   Remplit: category, department, commune
   
2. Super Admin examine la demande
   Voit: Profil, catégorie, ville
   
3. Si approuvé:
   Rôle: "municipal_admin"
   Peut gérer sa ville
   
4. Si rejeté:
   Reste: "citizen"
   Doit refaire demande
```

---

## 💾 Base de Données

### **Tables Utilisées**

**1. `users`** - Utilisateurs connectés
```sql
id | email | password_hash | created_at
```

**2. `user_roles`** - Rôles et permissions
```sql
id | user_id | role | city
-- role ENUM: 'citizen', 'municipal_admin', 'super_admin'
```

**3. `reports`** - Signalements
```sql
id | user_id | title | status | city | ...
-- status ENUM: 'reported', 'confirmed', 'rejected', ...
```

**4. `director_requests`** - Demandes directeurs
```sql
id | user_id | category | status | reviewed_by
-- reviewed_by = ID du super admin qui a traité
```

---

## 🚀 Comment Tester

### **1. Se connecter en tant que Super Admin**

**URL :** `http://localhost:8081/superadmin`

**Identifiants (depuis SQL) :**
```
Email: vivikoko@gmail.com
Password: (celui défini dans la BDD)
```

### **2. Navigation**

Après connexion :
```
Dashboard
  ↓
Gérer les Signalements → Confirmer/Rejeter
  ↓
Demandes Directeurs → Approuver/Rejeter
  ↓
Statistiques → Voir répartition
```

### **3. Tester le Workflow**

**Scénario complet :**
1. Connectez-vous en Super Admin
2. Allez dans "Gérer les Signalements"
3. Filtrez par "En attente"
4. Confirmez un signalement
5. Vérifiez qu'il apparaît dans "Confirmés"
6. Allez dans "Demandes Directeurs"
7. Approuvez une demande
8. Vérifiez les statistiques dans "Utilisateurs"

---

## 📁 Structure des Fichiers

```
src/pages/superadmin/
├── Login.tsx              ← Page de connexion (/superadmin)
├── Dashboard.tsx          ← Dashboard principal
├── Signalements.tsx       ← Gestion des signalements
├── Directeurs.tsx         ← Gestion des directeurs
└── Utilisateurs.tsx       ← Statistiques utilisateurs

src/App.tsx                ← Routes ajoutées
```

---

## 🔑 Routes Créées

```typescript
// Dans App.tsx
<Route path="/superadmin" element={<SuperAdminLogin />} />
<Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
<Route path="/superadmin/signalements" element={<SuperAdminSignalements />} />
<Route path="/superadmin/directeurs" element={<SuperAdminDirecteurs />} />
<Route path="/superadmin/utilisateurs" element={<SuperAdminUtilisateurs />} />
```

---

## ✅ Checklist de Test

- [ ] Accéder à `/superadmin` → Formulaire s'affiche
- [ ] Se connecter avec compte super_admin
- [ ] Dashboard affiche les statistiques
- [ ] Navigation vers "Gérer les Signalements" fonctionne
- [ ] Confirmer un signalement fonctionne
- [ ] Rejeter un signalement fonctionne
- [ ] Navigation vers "Demandes Directeurs" fonctionne
- [ ] Approuver une demande fonctionne
- [ ] Rejeter une demande fonctionne
- [ ] Statistiques utilisateurs correctes
- [ ] Déconnexion fonctionne
- [ ] Tentative d'accès sans auth → Redirigé vers login

---

## 🎉 Résumé

Le portail Super Admin est maintenant **opérationnel** avec :

✅ **5 pages complètes**  
✅ **Authentification sécurisée** par rôle  
✅ **Workflow de validation** complet  
✅ **Statistiques en temps réel**  
✅ **Design premium** distinctif  
✅ **Navigation intuitive**  
✅ **Protection des routes**  

**URL d'accès :** `http://localhost:8081/superadmin`

---

**Développé pour Urban Benin229** 🇧🇯  
*Administration sécurisée et centralisée*
