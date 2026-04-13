# 🔧 IMPLÉMENTATION TÂCHES 6 & 7

## TASK 6 : Colonne Photo dans tous les tableaux

### Fichier : `src/pages/superadmin/Signalements.tsx` ✅ DÉJÀ FAIT

La colonne photo est déjà implémentée dans Signalements.tsx (ligne ~220) :

```tsx
<TableCell>
  <Avatar className="h-10 w-10 rounded-lg cursor-pointer hover:scale-110 transition-transform">
    <AvatarFallback className="bg-blue-100 text-blue-700 font-semibold">
      {report.title.charAt(0)}
    </AvatarFallback>
  </Avatar>
</TableCell>
```

✅ **Cette tâche est COMPLÈTE pour Signalements**

---

### Fichier : `src/pages/superadmin/Directeurs.tsx` (Agences de service)

**Modifications à appliquer :**

1. Import des composants :
```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
```

2. Remplacer l'affichage actuel par un tableau (chercher la section d'affichage) :

```tsx
<Table>
  <TableHeader>
    <TableRow className="bg-primary text-white">
      <TableHead className="w-[80px]">Photo</TableHead>
      <TableHead>Nom</TableHead>
      <TableHead>Département</TableHead>
      <TableHead>Statut</TableHead>
      <TableHead>Date d'inscription</TableHead>
      <TableHead className="text-right">Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {agences.map((agence, index) => (
      <TableRow key={agence.id} className={index % 2 === 0 ? 'bg-muted/30' : 'bg-background'}>
        <TableCell>
          <Avatar className="h-10 w-10 rounded-lg cursor-pointer hover:scale-110 transition-transform">
            {agence.photo_url ? (
              <AvatarImage src={agence.photo_url} alt={agence.nom} />
            ) : (
              <AvatarFallback className="bg-blue-100 text-blue-700 font-semibold">
                {agence.nom.charAt(0)}
              </AvatarFallback>
            )}
          </Avatar>
        </TableCell>
        <TableCell className="font-medium">{agence.nom}</TableCell>
        <TableCell>{agence.departement}</TableCell>
        <TableCell>
          <Badge variant={agence.statut === 'approuve' ? 'default' : 'secondary'}>
            {agence.statut === 'approuve' ? '✅ Approuvée' : '⏳ En attente'}
          </Badge>
        </TableCell>
        <TableCell className="text-muted-foreground">
          {new Date(agence.created_at).toLocaleDateString('fr-FR')}
        </TableCell>
        <TableCell className="text-right">
          <div className="flex gap-2 justify-end">
            <Button size="sm" onClick={() => handleApprove(agence.id)}>
              <CheckCircle2 className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="destructive" onClick={() => handleReject(agence.id)}>
              <XCircle className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate(`/superadmin/agences/${agence.id}`)}>
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

---

### Fichier : `src/pages/superadmin/Utilisateurs.tsx`

**Modifications à appliquer :**

1. Imports nécessaires (déjà présents) :
```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
```

2. Après la suppression de la section "Répartition", remplacer l'affichage par cartes par un tableau :

Chercher :
```tsx
{getFilteredUsers().map((user) => (
  <Card key={user.id}>...</Card>
))}
```

Remplacer par :
```tsx
<Card className="border-primary/20 shadow-md">
  <Table>
    <TableHeader>
      <TableRow className="bg-primary text-white">
        <TableHead className="w-[80px]">Photo</TableHead>
        <TableHead>Nom complet</TableHead>
        <TableHead>Email</TableHead>
        <TableHead>Rôle</TableHead>
        <TableHead>Ville</TableHead>
        <TableHead>Date d'inscription</TableHead>
        <TableHead>Statut</TableHead>
        <TableHead className="text-right">Actions</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {getFilteredUsers().map((user, index) => (
        <TableRow key={user.id} className={index % 2 === 0 ? 'bg-muted/30' : 'bg-background'}>
          <TableCell>
            <Avatar className="h-10 w-10 rounded-full cursor-pointer hover:scale-110 transition-transform">
              {user.avatar_url ? (
                <AvatarImage src={user.avatar_url} alt={user.full_name} />
              ) : (
                <AvatarFallback className="bg-purple-100 text-purple-700 font-semibold">
                  {user.full_name.charAt(0)}
                </AvatarFallback>
              )}
            </Avatar>
          </TableCell>
          <TableCell className="font-medium">{user.full_name}</TableCell>
          <TableCell>{user.email}</TableCell>
          <TableCell>
            <Badge variant={getRoleBadgeVariant(user.role)}>
              {getRoleLabel(user.role)}
            </Badge>
          </TableCell>
          <TableCell>{user.city || 'N/A'}</TableCell>
          <TableCell className="text-muted-foreground">
            {new Date(user.created_at).toLocaleDateString('fr-FR')}
          </TableCell>
          <TableCell>
            <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
              {user.status === 'active' ? '✅ Actif' : '❌ Inactif'}
            </Badge>
          </TableCell>
          <TableCell className="text-right">
            <div className="flex gap-2 justify-end">
              <Button size="sm" onClick={() => editUser(user)}>Modifier</Button>
              <Button size="sm" variant="destructive" onClick={() => deleteUser(user.id)}>Supprimer</Button>
            </div>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</Card>
```

---

## TASK 7 : Barre de recherche globale dans le Header

### Fichier : `src/components/superadmin/SuperAdminHeader.tsx`

**Modifications à appliquer :**

1. Ajouter les imports :
```tsx
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";
import { Search, FileText, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
```

2. Dans le composant, ajouter les états :
```tsx
const [searchQuery, setSearchQuery] = useState("");
const [searchResults, setSearchResults] = useState<any[]>([]);
const [isOpen, setIsOpen] = useState(false);
```

3. Ajouter l'effet de recherche avec debounce :
```tsx
useEffect(() => {
  const timer = setTimeout(() => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    } else {
      setSearchResults([]);
      setIsOpen(false);
    }
  }, 300); // Debounce 300ms
  
  return () => clearTimeout(timer);
}, [searchQuery]);

const performSearch = async (query: string) => {
  try {
    const token = localStorage.getItem("authToken");
    const response = await fetch(`http://localhost:3001/admin/search?q=${query}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      setSearchResults(data);
      setIsOpen(true);
    }
  } catch (error) {
    console.error('Erreur recherche:', error);
  }
};
```

4. Dans le render, ajouter la barre de recherche APRÈS le titre :

Chercher :
```tsx
<div className="flex items-center gap-3">
  <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
  {icon}
</div>
```

Ajouter APRÈS ce bloc :
```tsx
{/* Barre de recherche globale - NOUVEAU */}
<div className="flex-1 max-w-md mx-4">
  <Popover open={isOpen && searchResults.length > 0} onOpenChange={setIsOpen}>
    <PopoverTrigger asChild>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Rechercher un signalement, un utilisateur..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          className="pl-10 bg-background/50 border-primary/30 focus-visible:ring-primary"
        />
      </div>
    </PopoverTrigger>
    <PopoverContent className="w-[400px] p-0" align="end">
      <Command>
        <CommandInput placeholder="Rechercher..." value={searchQuery} onValueChange={setSearchQuery} />
        <CommandList>
          <CommandEmpty>Aucun résultat trouvé</CommandEmpty>
          
          {/* Signalements */}
          <CommandGroup heading="Signalements">
            {searchResults.filter((r: any) => r.type === 'report').map((result: any) => (
              <CommandItem
                key={result.id}
                onSelect={() => {
                  navigate(`/superadmin/signalements/${result.id}`);
                  setIsOpen(false);
                }}
              >
                <FileText className="mr-2 h-4 w-4" />
                <span className="truncate">{result.title}</span>
                <Badge variant="outline" className="ml-auto flex-shrink-0">
                  {result.city}
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
          
          {/* Utilisateurs */}
          <CommandGroup heading="Utilisateurs">
            {searchResults.filter((r: any) => r.type === 'user').map((result: any) => (
              <CommandItem
                key={result.id}
                onSelect={() => {
                  navigate(`/superadmin/utilisateurs`);
                  setIsOpen(false);
                }}
              >
                <Users className="mr-2 h-4 w-4" />
                <span className="truncate">{result.name}</span>
                <Badge variant="secondary" className="ml-auto flex-shrink-0">
                  {result.role}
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

---

### Fichier : `server/server.js`

**Ajouter l'endpoint de recherche :**

Ajouter APRÈS la route `/admin/stats` (vers ligne ~400) :

```javascript
// Endpoint de recherche globale
app.get('/admin/search', authenticateToken, async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.json({ reports: [], users: [], agencies: [] });
    }
    
    const searchTerm = `%${q}%}`;
    
    // Rechercher dans les signalements
    const [reports] = await pool.query(
      `SELECT id, title, city, category, status 
       FROM reports 
       WHERE title LIKE ? OR description LIKE ? OR city LIKE ?
       LIMIT 10`,
      [searchTerm, searchTerm, searchTerm]
    );
    
    // Rechercher dans les utilisateurs
    const [users] = await pool.query(
      `SELECT id, full_name as name, email, role 
       FROM users 
       WHERE full_name LIKE ? OR email LIKE ?
       LIMIT 10`,
      [searchTerm, searchTerm]
    );
    
    // Formater les résultats
    const formattedResults = [
      ...reports.map(r => ({ type: 'report', ...r })),
      ...users.map(u => ({ type: 'user', ...u }))
    ];
    
    res.json(formattedResults);
  } catch (error) {
    console.error('Erreur recherche:', error);
    res.status(500).json({ error: 'Erreur lors de la recherche' });
  }
});
```

---

## ✅ CHECKLIST FINALE

### Task 6 - Colonne Photo :
- [x] Signalements.tsx ✅ **DÉJÀ FAIT**
- [ ] Directeurs.tsx → À faire
- [ ] Utilisateurs.tsx → À faire (après suppression répartition)

### Task 7 - Barre de recherche :
- [ ] SuperAdminHeader.tsx → À faire
- [ ] server/server.js → À faire (endpoint /admin/search)

---

## 📝 NOTES IMPORTANTES

1. **Pour les photos** : Toujours utiliser un AvatarFallback avec l'initiale si pas d'image
2. **Pour les tableaux** : Header en bleu (`bg-primary text-white`), lignes alternées
3. **Pour la recherche** : Debounce 300ms IMPÉRATIF pour ne pas surcharger le serveur
4. **Backend** : Penser à ajouter la limite (LIMIT 10) pour chaque requête

---

**Fin du guide d'implémentation** 🎯
