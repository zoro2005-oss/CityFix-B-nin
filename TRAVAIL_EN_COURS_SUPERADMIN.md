# 🔧 MODIFICATIONS RESTANTES — Super Admin

**Date :** 24 Mars 2026  
**Statut :** ⏳ **EN COURS - GUIDE POUR SUITE**

---

## ✅ **MODIFICATIONS DÉJÀ APPLIQUÉES**

### **1. Dashboard - Graphiques Recharts** ✅
**Fichier :** `src/pages/superadmin/Dashboard.tsx`
- ✅ Ajout BarChart (évolution signalements/mois)
- ✅ Ajout PieChart (répartition par statut)
- ✅ Ajout LineChart (évolution inscriptions)
- ✅ Données mockées (à remplacer par API)

### **2. Renommage Directeurs → Agences de Service** ✅
**Fichiers modifiés :**
- ✅ `SuperAdminSidebar.tsx` - Label + route `/agences`
- ✅ `App.tsx` - Routes `/superadmin/agences`
- ✅ `SuperAdminRoute.tsx` - Routes internes

---

## ⏳ **MODIFICATIONS À APPLIQUER**

### **TASK 2 : Signalements - Dropdown + Tableau**

**Fichier :** `src/pages/superadmin/Signalements.tsx`

**Modifications requises :**

#### A. Remplacer filtres actuels par Dropdown
```tsx
// ACTUEL : Deux Select (statut + catégorie)
<Select value={filter} ...>...</Select>
<Select value={categoryFilter} ...>...</Select>

// NOUVEAU : Un seul DropdownMenu avec 3 options
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="outline" className="gap-2">
      <FileText className="h-4 w-4" />
      Signalements
      <ChevronDown className="h-4 w-4" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={() => setStatusFilter("all")}>
      Tous les signalements
    </DropdownMenuItem>
    <DropdownMenuItem onClick={() => setStatusFilter("pending")}>
      📋 En attente
    </DropdownMenuItem>
    <DropdownMenuItem onClick={() => setStatusFilter("confirmed")}>
      ✅ Confirmés
    </DropdownMenuItem>
    <DropdownMenuItem onClick={() => setStatusFilter("rejected")}>
      ❌ Rejetés (inclus dans "En attente")
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

#### B. Remplacer affichage carte par Tableau structuré
```tsx
// ACTUEL : Cartes empilées
{filteredReports.map((report) => (
  <Card key={report.id}>...</Card>
))}

// NOUVEAU : Tableau avec header coloré
<Table>
  <TableHeader>
    <TableRow className="bg-primary text-white">
      <TableHead>Photo</TableHead>
      <TableHead>Titre</TableHead>
      <TableHead>Ville</TableHead>
      <TableHead>Catégorie</TableHead>
      <TableHead>Date</TableHead>
      <TableHead>Statut</TableHead>
      <TableHead>Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {filteredReports.map((report, index) => (
      <TableRow 
        key={report.id}
        className={index % 2 === 0 ? 'bg-muted/30' : 'bg-background'}
      >
        {/* Colonne Photo */}
        <TableHead>
          <Avatar className="h-10 w-10 cursor-pointer" onClick={() => openLightbox(report.image)}>
            {report.image ? (
              <AvatarImage src={report.image} />
            ) : (
              <AvatarFallback>{report.title.charAt(0)}</AvatarFallback>
            )}
          </Avatar>
        </TableHead>
        
        {/* Autres colonnes */}
        <TableHead className="font-medium">{report.title}</TableHead>
        <TableHead>{report.city}</TableHead>
        <TableHead><Badge variant="outline">{report.category}</Badge></TableHead>
        <TableHead>{formatDate(report.created_at)}</TableHead>
        <TableHead>{getStatusBadge(report.status)}</TableHead>
        <TableHead>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => handleConfirm(report.id)}>
              <CheckCircle2 className="h-4 w-4" /> Confirmer
            </Button>
            <Button size="sm" variant="destructive" onClick={() => handleReject(report.id)}>
              <XCircle className="h-4 w-4" /> Rejeter
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate(`/superadmin/signalements/${report.id}`)}>
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </TableHead>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

**Composants à importer :**
```tsx
import { Table, TableHeader, TableBody, TableRow, TableHead, TableHead } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
```

---

### **TASK 4 : Utilisateurs - Tableau structuré**

**Fichier :** `src/pages/superadmin/Utilisateurs.tsx`

**Modifications requises :**

#### A. Supprimer section "Répartition des Utilisateurs"
```tsx
// SUPPRIMER ce bloc :
<Card>
  <CardHeader>
    <CardTitle>Répartition des Utilisateurs</CardTitle>
  </CardHeader>
  <CardContent>
    {/* Carte ou graphique de répartition */}
  </CardContent>
</Card>
```

#### B. Créer tableau structuré
```tsx
<Table>
  <TableHeader>
    <TableRow className="bg-primary text-white">
      <TableHead>Photo</TableHead>
      <TableHead>Nom complet</TableHead>
      <TableHead>Email</TableHead>
      <TableHead>Rôle</TableHead>
      <TableHead>Ville</TableHead>
      <TableHead>Date d'inscription</TableHead>
      <TableHead>Statut</TableHead>
      <TableHead>Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {users.map((user, index) => (
      <TableRow key={user.id} className={index % 2 === 0 ? 'bg-muted/30' : 'bg-background'}>
        <TableHead>
          <Avatar className="h-10 w-10">
            {user.avatar_url ? (
              <AvatarImage src={user.avatar_url} />
            ) : (
              <AvatarFallback>{user.full_name.charAt(0)}</AvatarFallback>
            )}
          </Avatar>
        </TableHead>
        <TableHead className="font-medium">{user.full_name}</TableHead>
        <TableHead>{user.email}</TableHead>
        <TableHead>
          <Badge variant={getRoleBadgeVariant(user.role)}>
            {getRoleLabel(user.role)}
          </Badge>
        </TableHead>
        <TableHead>{user.city || 'N/A'}</TableHead>
        <TableHead>{formatDate(user.created_at)}</TableHead>
        <TableHead>
          <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
            {user.status === 'active' ? '✅ Actif' : '❌ Inactif'}
          </Badge>
        </TableHead>
        <TableHead>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => editUser(user)}>Modifier</Button>
            <Button size="sm" variant="destructive" onClick={() => deleteUser(user.id)}>Supprimer</Button>
          </div>
        </TableHead>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

---

### **TASK 5 : Formulaire Utilisateur - 3 Rôles**

**Fichier :** `src/pages/superadmin/Utilisateurs.tsx` (dans le formulaire de création/édition)

**Modification du select de rôle :**

```tsx
// ACTUEL (probablement) :
<select value={role} onChange={...}>
  <option value="citizen">Citoyen</option>
  <option value="municipal_admin">Municipal Admin</option>
  <option value="director">Directeur</option>
</select>

// NOUVEAU :
<div className="space-y-2">
  <label className="text-sm font-medium">Rôle</label>
  <Select value={role} onValueChange={setRole}>
    <SelectTrigger>
      <SelectValue placeholder="Sélectionner un rôle" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="signalement">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Signalement
        </div>
      </SelectItem>
      <SelectItem value="agence_de_service">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4" />
          Agence de service
        </div>
      </SelectItem>
      <SelectItem value="admin">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4" />
          Admin
        </div>
      </SelectItem>
    </SelectContent>
  </Select>
  <p className="text-xs text-muted-foreground">
    Ces rôles s'appliquent uniquement dans l'interface Super Admin
  </p>
</div>
```

**Correspondance des valeurs :**
- `signalement` → Affiché comme "Signalement" (citoyen qui fait des signalements)
- `agence_de_service` → Affiché comme "Agence de service" (ancien directeur)
- `admin` → Affiché comme "Admin" (administrateur municipal)

---

### **TASK 6 : Tous Tableaux - Colonne Photo**

**Fichiers concernés :**
- `Signalements.tsx`
- `Directeurs.tsx` (devenu `Agences.tsx`)
- `Utilisateurs.tsx`

**Pour chaque tableau, modifier la première colonne :**

#### Pour Signalements :
```tsx
<TableHead className="w-[80px]">Photo</TableHead>

// Dans TableBody :
<TableHead>
  <Avatar 
    className="h-10 w-10 rounded-lg cursor-pointer"
    onClick={() => openLightbox(report.image_url)}
  >
    {report.image_url ? (
      <AvatarImage src={report.image_url} alt={report.title} />
    ) : (
      <AvatarFallback className="bg-primary/10 text-primary">
        {report.title.charAt(0)}
      </AvatarFallback>
    )}
  </Avatar>
</TableHead>
```

#### Pour Agences de service :
```tsx
<Avatar 
  className="h-10 w-10 rounded-lg cursor-pointer"
  onClick={() => openLightbox(agence.photo_url)}
>
  {agence.photo_url ? (
    <AvatarImage src={agence.photo_url} alt={agence.nom} />
  ) : (
    <AvatarFallback className="bg-blue-100 text-blue-700">
      {agence.nom.charAt(0)}
    </AvatarFallback>
  )}
</Avatar>
```

#### Pour Utilisateurs :
```tsx
<Avatar 
  className="h-10 w-10 rounded-full cursor-pointer"
  onClick={() => openLightbox(user.avatar_url)}
>
  {user.avatar_url ? (
    <AvatarImage src={user.avatar_url} alt={user.full_name} />
  ) : (
    <AvatarFallback className="bg-purple-100 text-purple-700">
      {user.full_name.charAt(0)}
    </AvatarFallback>
  )}
</Avatar>
```

**Supprimer colonne ID :**
- Simply remove `<TableHead>ID</TableHead>` et la cellule correspondante

---

### **TASK 7 : Header - Barre de Recherche Globale**

**Fichier :** `src/components/superadmin/SuperAdminHeader.tsx`

**Ajouter dans le header :**

```tsx
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";
import { Search } from "lucide-react";

// Dans le composant :
const [searchQuery, setSearchQuery] = useState("");
const [searchResults, setSearchResults] = useState([]);
const [isOpen, setIsOpen] = useState(false);

// Fonction de recherche avec debounce
useEffect(() => {
  const timer = setTimeout(() => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    } else {
      setSearchResults([]);
    }
  }, 300);
  
  return () => clearTimeout(timer);
}, [searchQuery]);

const performSearch = async (query: string) => {
  try {
    const response = await fetch(`http://localhost:3001/admin/search?q=${query}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    setSearchResults(data);
  } catch (error) {
    console.error('Erreur recherche:', error);
  }
};

// Dans le render, ajouter après le titre :
<div className="flex-1 max-w-md mx-4">
  <Popover open={isOpen && searchResults.length > 0} onOpenChange={setIsOpen}>
    <PopoverTrigger asChild>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Rechercher..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          className="pl-10 bg-background/50 border-primary/30"
        />
      </div>
    </PopoverTrigger>
    <PopoverContent className="w-[400px] p-0" align="end">
      <Command>
        <CommandInput placeholder="Rechercher..." value={searchQuery} />
        <CommandList>
          <CommandEmpty>Aucun résultat</CommandEmpty>
          <CommandGroup heading="Signalements">
            {searchResults.filter(r => r.type === 'report').map(result => (
              <CommandItem
                key={result.id}
                onSelect={() => navigate(result.url)}
              >
                <FileText className="mr-2 h-4 w-4" />
                <span>{result.title}</span>
                <Badge variant="outline" className="ml-auto">
                  {result.city}
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Utilisateurs">
            {searchResults.filter(r => r.type === 'user').map(result => (
              <CommandItem
                key={result.id}
                onSelect={() => navigate(result.url)}
              >
                <Users className="mr-2 h-4 w-4" />
                <span>{result.name}</span>
                <Badge variant="secondary" className="ml-auto">
                  {result.role}
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Agences">
            {searchResults.filter(r => r.type === 'agency').map(result => (
              <CommandItem
                key={result.id}
                onSelect={() => navigate(result.url)}
              >
                <Users className="mr-2 h-4 w-4" />
                <span>{result.name}</span>
                <Badge variant="outline" className="ml-auto">
                  {result.department}
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover>
</div>
```

**Backend requis :**
Créer endpoint `/admin/search` dans `server/server.js` :
```javascript
app.get('/admin/search', authenticateToken, async (req, res) => {
  const { q } = req.query;
  
  // Rechercher dans signalements, utilisateurs, agences
  const [reports, users, agencies] = await Promise.all([
    pool.query('SELECT * FROM reports WHERE title LIKE ? OR description LIKE ?', [`%${q}%`]),
    pool.query('SELECT * FROM users WHERE full_name LIKE ? OR email LIKE ?', [`%${q}%`]),
    pool.query('SELECT * FROM agencies WHERE name LIKE ?', [`%${q}%`])
  ]);
  
  res.json({
    reports: reports[0].map(r => ({ type: 'report', ...r })),
    users: users[0].map(u => ({ type: 'user', ...u })),
    agencies: agencies[0].map(a => ({ type: 'agency', ...a }))
  });
});
```

---

## 📊 **RÉCAPITULATIF DES FICHIERS À MODIFIER**

| Task | Fichier | Modifications | Priorité |
|------|---------|---------------|----------|
| 2 | `Signalements.tsx` | Dropdown + Tableau | 🔴 Haute |
| 4 | `Utilisateurs.tsx` | Supprimer répartition + Tableau | 🟡 Moyenne |
| 5 | `Utilisateurs.tsx` | Formulaire (3 rôles) | 🟡 Moyenne |
| 6 | `Signalements.tsx` | Colonne Photo | 🟢 Basse |
| 6 | `Directeurs.tsx` | Colonne Photo | 🟢 Basse |
| 6 | `Utilisateurs.tsx` | Colonne Photo | 🟢 Basse |
| 7 | `SuperAdminHeader.tsx` | Barre recherche | 🔴 Haute |
| 7 | `server/server.js` | Endpoint search | 🔴 Haute |

---

## 🎯 **ORDRE RECOMMANDÉ**

1. **Task 2** - Signalements (Dropdown + Tableau)
2. **Task 4** - Utilisateurs (Tableau)
3. **Task 5** - Utilisateurs (Formulaire 3 rôles)
4. **Task 6** - Tous tableaux (Colonne Photo)
5. **Task 7** - Header + Backend (Recherche)

---

## 💡 **NOTES IMPORTANTES**

### **Pour les Photos/Images :**
- Utiliser `Avatar` component de shadcn/ui
- Taille : `h-10 w-10` (40x40px)
- Arrondi : `rounded-lg` pour signalements/agences, `rounded-full` pour utilisateurs
- Placeholder : Initiale du nom si pas d'image
- Lightbox : Ouvrir en grand au clic (modal simple)

### **Pour les Tableaux :**
- Header : `bg-primary text-white`
- Lignes alternées : `even:bg-muted/30 odd:bg-background`
- Badges colorés selon statut/rôle
- Boutons d'action avec icônes

### **Pour la Recherche :**
- Debounce 300ms impératif
- Résultats groupés par type
- Navigation au clic
- Endpoint backend nécessaire

---

## ✅ **CHECKLIST FINALE**

- [ ] Signalements - Dropdown Menu
- [ ] Signalements - Tableau structuré
- [ ] Utilisateurs - Supprimer répartition
- [ ] Utilisateurs - Tableau structuré
- [ ] Utilisateurs - Formulaire 3 rôles
- [ ] Tableaux - Colonne Photo (3 fichiers)
- [ ] Tableaux - Supprimer colonne ID
- [ ] Header - Barre recherche
- [ ] Backend - Endpoint search

---

**Fin du document de travail - Reprendre avec ces instructions !** 🔧✨
