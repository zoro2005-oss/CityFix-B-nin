# 🎨 SUPER ADMIN - DIFFÉRENCES VISUELLES

## 📊 COMPARAISON CÔTE À CÔTE

### 🔵 SITE CITOYEN vs 🔴 SITE SUPER ADMIN

```
┌─────────────────────────────────┐   ┌─────────────────────────────────┐
│    SITE CITOYEN                 │   │    SITE SUPER ADMIN             │
│                                 │   │                                 │
│  ╔═══════════════════════╗     │   │  ╔═══════════════════════╗     │
│  ║  URBAN BENIN 229      ║     │   │  ║  🛡️ SUPER ADMIN      ║     │
│  ║  (Header BLEU)        ║     │   │  ║  (Header ROUGE)       ║     │
│  ╚═══════════════════════╝     │   │  ╚═══════════════════════╝     │
│                                 │   │                                 │
│  Menu horizontal                │   │  Sidebar verticale            │
│  ───────────────                │   │  ─────────────────              │
│  • Dashboard                    │   │  ╔══════════════╗               │
│  • Signaler                     │   │  ║ Tableau de   ║               │
│  • Carte                        │   │  ║ bord         ║               │
│  • Mes signalements             │   │  ╠══════════════╣               │
│                                 │   │  ║ Signalements ║               │
│  Mes données uniquement         │   │  ╠══════════════╣               │
│                                 │   │  ║ Utilisateurs ║               │
│  Actions limitées               │   │  ╠══════════════╣               │
│  - Créer signalement           │   │  ║ Directeurs   ║               │
│  - Voter                        │   │  ╚══════════════╝               │
│  - Commenter                    │   │                                 │
│                                 │   │  TOUTES les données           │
│                                 │   │                                 │
│  Actions admin                  │   │
│  - Voir TOUS signalements      │   │
│  - Confirmer/Rejeter           │   │
│  - Créer utilisateurs          │   │
│  - Approuver directeurs        │   │
│  - Stats globales              │   │
│                                 │   │
└─────────────────────────────────┘   └─────────────────────────────────┘
```

---

## 🎨 PALETTE DE COULEURS

### Site Citoyen
```css
Primary:   Blue-600  (#2563eb)
Secondary: Indigo-700 (#4338ca)
Background: Blue-50  (#eff6ff)
Header:    White     (#ffffff) + Blue border
```

### Site Super Admin
```css
Primary:   Red-600   (#dc2626)
Secondary: Red-800   (#991b1b)
Background: Red-50   (#fef2f2)
Header:    Red Gradient (#991b1b → #dc2626)
```

---

## 📍 URLS - COMPARAISON

| Fonction | Citoyen | Super Admin |
|----------|---------|-------------|
| **Accueil** | `/` | `/superadmin` |
| **Dashboard** | `/dashboard` | `/superadmin/dashboard` |
| **Signalements** | `/signalements` | `/superadmin/signalements` |
| **Créer** | `/signaler` | ❌ (pas disponible) |
| **Carte** | `/carte` | ❌ (pas disponible) |
| **Utilisateurs** | ❌ | `/superadmin/utilisateurs` |
| **Directeurs** | ❌ | `/superadmin/directeurs` |
| **Stats** | Partielles | `/superadmin/statistiques` |
| **Login** | `/connexion` | `/superadmin` |

---

## 🔐 AUTHENTIFICATION

### Commune aux deux sites
- Même table `users`
- Même table `user_roles`
- Mêmes tokens JWT

### Différences
| Aspect | Citoyen | Super Admin |
|--------|---------|-------------|
| **Rôle requis** | `citizen` | `super_admin` |
| **Email typique** | `citoyen@gmail.com` | `chery@gmail.com` |
| **Redirection si non connecté** | `/connexion` | `/superadmin` |
| **Storage key** | `userRole: citizen` | `userRole: super_admin` |

---

## 👁️ VISUEL - HEADER

### Header Citoyen
```
┌────────────────────────────────────────────────────┐
│  🏙️ URBAN BENIN 229        👤 Jean  🔔  ⚙️       │
│  (Bleu clair + Logo)                               │
└────────────────────────────────────────────────────┘
```

### Header Super Admin
```
┌────────────────────────────────────────────────────┐
│  🛡️ Super Admin   👁️ chery@gmail.com  🔓 Déconn. │
│  (ROUGE foncé + Bouclier)                          │
└────────────────────────────────────────────────────┘
```

---

## 📱 NAVIGATION

### Citoyen (Mobile)
```
☰ Menu
├── Dashboard
├── Signaler
├── Carte
├── Mes signalements
├── Paramètres
└── Déconnexion
```

### Super Admin (Mobile)
```
☰ Menu
├── Tableau de bord
├── Signalements
├── Directeurs (badge)
├── Utilisateurs
├── Statistiques
├── Paramètres
└── Déconnexion
```

---

## 🎯 FONCTIONNALITÉS

### Uniquement Citoyen
- ✅ Créer un nouveau signalement
- ✅ Voter pour des signalements
- ✅ Commenter
- ✅ Voir SES signalements
- ✅ Modifier SON profil

### Uniquement Super Admin
- ✅ Voir TOUS les signalements
- ✅ Confirmer/Rejeter signalements
- ✅ Créer/modifier/supprimer utilisateurs
- ✅ Approuver/rejeter demandes directeurs
- ✅ Stats globales
- ✅ Gérer TOUS les rôles

---

## 📊 DONNÉES ACCÉSSIBLES

### Citoyen
```sql
SELECT * FROM reports WHERE user_id = 'MOI';
SELECT * FROM comments WHERE user_id = 'MOI';
SELECT * FROM votes WHERE user_id = 'MOI';
```

### Super Admin
```sql
SELECT * FROM reports;              -- TOUS
SELECT * FROM users;                -- TOUS
SELECT * FROM user_roles;           -- TOUS
SELECT * FROM comments;             -- TOUS
SELECT * FROM director_requests;    -- TOUS
SELECT COUNT(*) FROM ...;           -- STATS
```

---

## 🔄 FLUX TYPIQUE

### Exemple: Nouveau signalement

1. **Citoyen** va sur `/signaler`
2. Remplit le formulaire
3. Soumet → Le signalement est créé
4. Voit son signalement dans `/mes-signalements`
5. ⏳ Attend la validation

6. **Super Admin** voit le signalement dans `/superadmin/signalements`
7. Clique sur "Voir détails"
8. Vérifie les informations
9. Clique sur "Confirmer"
10. ✅ Le statut change pour TOUT LE MONDE

---

## 🎭 RÔLES DANS LA DB

### Table `user_roles`
```sql
+----------------------------------+-----------+-----------------+
| user_id                          | role      | city            |
+----------------------------------+-----------+-----------------+
| xxx-citoyen-xxx                  | citizen   | NULL            |
| yyy-admin-yyy                    | municipal_admin | Cotonou   |
| zzz-super-zzz                    | super_admin   | NULL        |
+----------------------------------+-----------+-----------------+
```

### Correspondance emails
```
citoyen@gmail.com       → citizen
admin.cotonou@gmail.com → municipal_admin
chery@gmail.com         → super_admin
```

---

## ✨ EN RÉSUMÉ

| Critère | Citoyen | Super Admin |
|---------|---------|-------------|
| **Couleur** | 🔵 Bleu | 🔴 Rouge |
| **URL base** | `/` | `/superadmin/` |
| **Navigation** | Menu horizontal | Sidebar |
| **Données** | Limitées | Totales |
| **Actions** | Création | Validation |
| **Portée** | Personnel | Global |

---

## 🚀 POUR TESTER

### Test 1: Site Citoyen
```
1. Va sur: http://localhost:8080/
2. Connecte-toi avec: citoyen@gmail.com
3. Tu vois: Header BLEU
4. Tu peux: Créer signalement
```

### Test 2: Site Super Admin
```
1. Va sur: http://localhost:8080/superadmin
2. Connecte-toi avec: chery@gmail.com / admin123
3. Tu vois: Header ROUGE
4. Tu peux: TOUT voir et modifier
```

---

**DEUX INTERFACES, UNE SEULE BASE DE DONNÉES !** 🎉
