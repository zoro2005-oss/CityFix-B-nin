import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { 
  Shield, 
  LogOut, 
  Users, 
  TrendingUp,
  ArrowLeft,
  Menu,
  UserCheck,
  MapPin,
  UserPlus,
  X,
  FileText
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UserStats {
  totalUsers: number;
  citizens: number;
  municipalAdmins: number;
  superAdmins: number;
}

export default function SuperAdminUtilisateurs() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  
  // États pour le modal de création d'utilisateur
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("citizen");
  const [newUserCity, setNewUserCity] = useState("none");
  const [creatingUser, setCreatingUser] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    const role = localStorage.getItem("admin_role");
    
    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }

    loadStats(token);
  }, [navigate]);

  const loadStats = async (token: string) => {
    try {
      // Récupérer les utilisateurs
      const response = await fetch("http://localhost:3001/admin/users", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const users = await response.json();
        setAllUsers(users);
        
        // Calculer les statistiques par rôle
        const citizens = users.filter((u: any) => u.role === "citizen").length;
        const municipalAdmins = users.filter((u: any) => u.role === "municipal_admin").length;
        const superAdmins = users.filter((u: any) => u.role === "super_admin").length;
        
        setStats({
          totalUsers: users.length,
          citizens,
          municipalAdmins,
          superAdmins,
        });
      } else {
        toast.error("Impossible de charger les statistiques");
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_role");
    toast.success("Déconnexion réussie");
    navigate("/superadmin");
  };

  // Créer un nouvel utilisateur
  const handleCreateUser = async () => {
    if (!newUserName || !newUserEmail || !newUserPassword) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setCreatingUser(true);
    const token = localStorage.getItem("admin_token");

    try {
      const response = await fetch("http://localhost:3001/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          full_name: newUserName,
          email: newUserEmail,
          password: newUserPassword,
          role: newUserRole,
          city: newUserCity === "none" ? null : newUserCity,
        }),
      });

      if (response.ok) {
        toast.success("✅ Utilisateur créé avec succès !");
        // Réinitialiser le formulaire
        setNewUserName("");
        setNewUserEmail("");
        setNewUserPassword("");
        setNewUserRole("citizen");
        setNewUserCity("none");
        setCreateModalOpen(false);
        // Recharger la liste des utilisateurs
        loadStats(token!);
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Échec de la création");
      }
    } catch (error) {
      console.error("Erreur création utilisateur:", error);
      toast.error("Erreur lors de la création");
    } finally {
      setCreatingUser(false);
    }
  };

  // Filtrer les utilisateurs selon le bouton cliqué
  const getFilteredUsers = () => {
    if (!selectedFilter) return allUsers;
    if (selectedFilter === "citizen") return allUsers.filter((u: any) => u.role === "citizen");
    if (selectedFilter === "municipal_admin") return allUsers.filter((u: any) => u.role === "municipal_admin");
    if (selectedFilter === "super_admin") return allUsers.filter((u: any) => u.role === "super_admin");
    return allUsers;
  };

  const filteredUsers = getFilteredUsers();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      
      {/* Sidebar — fixée */}
      <div className="animate-fadeInLeft">
        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={() => setSidebarOpen(false)} 
        />
      </div>

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        
        {/* Header — fixé en haut */}
        <div className="flex-shrink-0 animate-fadeInLeft delay-100">
          <SuperAdminHeader
            title="Utilisateurs"
            icon={<TrendingUp className="h-6 w-6 text-white" />}
            showBackButton
            onBack={() => navigate("/superadmin/dashboard")}
            onMenuClick={() => setSidebarOpen(true)}
            onLogout={handleLogout}
          />
        </div>

        {/* Seul le main scrolle */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="container mx-auto">
          {/* Bouton Créer un utilisateur */}
          <div className="animate-fadeInRight delay-200">
            <div className="flex justify-between items-center mb-6">
              <div></div>
              <Button
                onClick={() => setCreateModalOpen(true)}
                className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 gap-2"
                size="sm"
              >
                <UserPlus className="h-4 w-4" />
                <span className="hidden sm:inline">Créer un utilisateur</span>
              </Button>
            </div>
          </div>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-muted-foreground">Chargement des statistiques...</p>
            </div>
          ) : stats ? (
            <div className="space-y-8">
              {/* Statistiques globales - BOUTONS CLIQUABLES */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <div className="animate-fadeInUp delay-300">
                  <StatCard
                    title="Total Utilisateurs"
                    value={stats.totalUsers}
                    icon={Users}
                    color="from-blue-500 to-blue-600"
                    onClick={() => setSelectedFilter(null)}
                    active={selectedFilter === null}
                  />
                </div>
                <div className="animate-fadeInUp delay-400">
                  <StatCard
                    title="Citoyens"
                    value={stats.citizens}
                    icon={UserCheck}
                    color="from-green-500 to-green-600"
                    onClick={() => setSelectedFilter("citizen")}
                    active={selectedFilter === "citizen"}
                    clickable
                  />
                </div>
                <div className="animate-fadeInUp delay-500">
                  <StatCard
                    title="Municipal Admins"
                    value={stats.municipalAdmins}
                    icon={MapPin}
                    color="from-indigo-500 to-indigo-600"
                    onClick={() => setSelectedFilter("municipal_admin")}
                    active={selectedFilter === "municipal_admin"}
                    clickable
                  />
                </div>
                <div className="animate-fadeInUp delay-600">
                  <StatCard
                    title="Super Admins"
                    value={stats.superAdmins}
                    icon={Shield}
                    color="from-purple-500 to-purple-600"
                    onClick={() => setSelectedFilter("super_admin")}
                    active={selectedFilter === "super_admin"}
                  />
                </div>
              </div>

              {/* Liste des utilisateurs - TABLEAU STRUCTURÉ */}
              <div className="animate-fadeInUp delay-600">
                <Card className="shadow-lg border-blue-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-600" />
                    {selectedFilter === "citizen" && "👥 Liste des Citoyens"}
                    {selectedFilter === "municipal_admin" && "🏛️ Liste des Municipal Admins"}
                    {selectedFilter === "super_admin" && "🛡️ Liste des Super Admins"}
                    {!selectedFilter && "📋 Tous les Utilisateurs"}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    {selectedFilter && (
                      <Button
                        onClick={() => setSelectedFilter(null)}
                        variant="outline"
                        size="sm"
                        className="gap-2"
                      >
                        Effacer le filtre
                      </Button>
                    )}
                    <Badge variant="secondary">
                      {filteredUsers.length} utilisateur{filteredUsers.length > 1 ? 's' : ''}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {filteredUsers.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">Aucun utilisateur trouvé</p>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-primary/20">
                      <table className="w-full bg-card">
                        <thead>
                          <tr className="bg-primary text-primary-foreground text-xs uppercase tracking-wider">
                            <th className="px-4 py-4 text-left font-semibold">Nom complet</th>
                            <th className="px-4 py-4 text-left font-semibold">Email</th>
                            <th className="px-4 py-4 text-left font-semibold">Ville</th>
                            <th className="px-4 py-4 text-left font-semibold">Rôle</th>
                            <th className="px-4 py-4 text-left font-semibold">Date d'inscription</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.map((user: any, index: number) => (
                            <tr
                              key={user.id}
                              className={`border-b border-primary/10 hover:bg-primary/5 transition-colors ${
                                index % 2 === 0 ? "bg-card" : "bg-muted/30"
                              }`}
                            >
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                                    <span className="text-primary font-bold text-sm">
                                      {(user.full_name || "?").split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)}
                                    </span>
                                  </div>
                                  <span className="font-semibold text-sm">{user.full_name || "Anonyme"}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className="text-muted-foreground text-sm">{user.email}</span>
                              </td>
                              <td className="px-4 py-3">
                                <span className="text-muted-foreground text-sm">{user.city || "—"}</span>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                  user.role === "super_admin"
                                    ? "bg-purple-100 text-purple-800"
                                    : user.role === "municipal_admin"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-green-100 text-green-800"
                                }`}>
                                  {user.role === "citizen" && "👥 Citoyen"}
                                  {user.role === "municipal_admin" && "🏛️ Municipal Admin"}
                                  {user.role === "super_admin" && "🛡️ Super Admin"}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className="text-muted-foreground text-sm">
                                  {new Date(user.created_at).toLocaleDateString('fr-FR', {
                                    day: '2-digit', month: 'short', year: 'numeric'
                                  })}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Impossible de charger les statistiques
              </CardContent>
            </Card>
          )}
          </div>
        </main>
      </div>

      {/* Modal de création d'utilisateur */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-green-600" />
              Créer un nouvel utilisateur
            </DialogTitle>
            <DialogDescription>
              Remplissez le formulaire ci-dessous pour créer un nouveau compte utilisateur.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nom complet *</Label>
              <Input
                id="fullName"
                placeholder="Jean Dupont"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="jean.dupont@example.com"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe *</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={newUserPassword}
                onChange={(e) => setNewUserPassword(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Rôle *</Label>
              <Select value={newUserRole} onValueChange={setNewUserRole}>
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

            <div className="space-y-2">
              <Label htmlFor="city">Ville (optionnel)</Label>
              <Select value={newUserCity} onValueChange={setNewUserCity}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une ville" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucune</SelectItem>
                  <SelectItem value="Cotonou">Cotonou</SelectItem>
                  <SelectItem value="Porto-Novo">Porto-Novo</SelectItem>
                  <SelectItem value="Parakou">Parakou</SelectItem>
                  <SelectItem value="Abomey-Calavi">Abomey-Calavi</SelectItem>
                  <SelectItem value="Godomey">Godomey</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateModalOpen(false)}
              disabled={creatingUser}
            >
              Annuler
            </Button>
            <Button
              onClick={handleCreateUser}
              className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800"
              disabled={creatingUser || !newUserName || !newUserEmail || !newUserPassword}
            >
              {creatingUser ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Création en cours...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Créer l'utilisateur
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Composant de carte statistique CLIQUABLE
function StatCard({
  title,
  value,
  icon: Icon,
  color,
  onClick,
  active,
  clickable = false,
}: {
  title: string;
  value: number;
  icon: any;
  color: string;
  onClick?: () => void;
  active?: boolean;
  clickable?: boolean;
}) {
  return (
    <Card 
      className={`shadow-lg hover:shadow-xl transition-shadow ${
        clickable ? 'cursor-pointer transform hover:scale-105' : ''
      } ${active ? 'ring-4 ring-blue-300' : ''}`}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-lg bg-gradient-to-br ${color}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value.toLocaleString()}</div>
        {clickable && (
          <p className="text-xs text-muted-foreground mt-2">
            {active ? '✅ Filtré' : '👆 Cliquer pour filtrer'}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
