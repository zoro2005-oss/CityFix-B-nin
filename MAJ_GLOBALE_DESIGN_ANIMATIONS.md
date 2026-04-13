# 🔧 MISE À JOUR GLOBALE - DESIGN & ANIMATIONS

**Date :** 24 Mars 2026  
**Objectif :** Uniformiser le design et ajouter animations sur toutes les pages

---

## ✅ MODIFICATIONS À APPLIQUER

### **1. Design Header - Bleu dégradé**

**Pattern à copier depuis SuperAdminHeader.tsx :**
```tsx
<header className="bg-gradient-to-r from-primary via-primary/90 to-accent shadow-xl border-b border-primary/20 sticky top-0 z-50">
```

**Pages à mettre à jour :**
- ❌ Directeurs.tsx (ligne 161)
- ❌ DirecteurDetail.tsx
- ❌ SignalementDetail.tsx
- ❌ Citoyens.tsx
- ❌ MunicipalAdmins.tsx
- ❌ Statistiques.tsx
- ❌ Parametres.tsx
- ❌ Utilisateurs.tsx (déjà partiellement fait)

---

### **2. Animations ScrollReveal**

**Imports à ajouter :**
```tsx
import { ScrollReveal } from "@/components/animations/ScrollReveal";
```

**Utilisation :**
```tsx
<ScrollReveal>
  <Card>...</Card>
</ScrollReveal>

<ScrollReveal delay={0.1}>
  <Card>...</Card>
</ScrollReveal>

<ScrollReveal delay={0.2}>
  <Card>...</Card>
</ScrollReveal>
```

**Pages à mettre à jour :**
- ❌ Toutes les pages avec des Cards

---

### **3. Sous-menus Dropdown**

#### Pour Signalements.tsx ✅ DÉJÀ FAIT
```tsx
<DropdownMenu>
  <DropdownMenuItem onClick={() => setStatusFilter("all")}>
    Tous les signalements
  </DropdownMenuItem>
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <DropdownMenuItem className="gap-2">
        Signalements
        <ChevronDown className="h-4 w-4 ml-auto" />
      </DropdownMenuItem>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem onClick={() => setStatusFilter("pending")}>
        📋 En attente
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => setStatusFilter("confirmed")}>
        ✅ Validés
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</DropdownMenu>
```

#### Pour Directeurs.tsx (Agences) - À FAIRE
Même structure avec :
- "Toutes les agences"
- Sous-menu "Agences" :
  - 🕐 En attente
  - ✅ Approuvées

---

## 📋 CHECKLIST

- [ ] Directeurs.tsx - Header + Sous-menu
- [ ] DirecteurDetail.tsx - Header
- [ ] SignalementDetail.tsx - Header
- [ ] Citoyens.tsx - Header
- [ ] MunicipalAdmins.tsx - Header
- [ ] Statistiques.tsx - Header + Animations
- [ ] Parametres.tsx - Header + Animations
- [ ] Utilisateurs.tsx - Animations
- [ ] Signalements.tsx - Animations (déjà fait pour dropdown)

---

**Fin du guide rapide** ⚡
