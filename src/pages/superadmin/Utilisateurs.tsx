import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Shield, UserCheck, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { SuperAdminLayout } from "@/components/superadmin/SuperAdminLayout";
import { StatCard } from "@/components/superadmin/StatCard";
import { AdminEmptyState, AdminLoading, AdminRoleBadge } from "@/components/superadmin/SuperAdminUI";
import { StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface User {
  id: string;
  email: string;
  full_name?: string;
  role: string;
  city?: string | null;
  created_at: string;
}

interface Stats {
  totalUsers: number;
  citizens: number;
  municipalAdmins: number;
  superAdmins: number;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function SuperAdminUtilisateurs() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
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
      const response = await fetch(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const users: User[] = await response.json();
        setAllUsers(users);
        setStats({
          totalUsers: users.length,
          citizens: users.filter((u) => u.role === "citizen").length,
          municipalAdmins: users.filter((u) => u.role === "municipal_admin").length,
          superAdmins: users.filter((u) => u.role === "super_admin").length,
        });
      } else {
        toast.error("Impossible de charger les utilisateurs");
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async () => {
    if (!newUserName || !newUserEmail || !newUserPassword) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setCreatingUser(true);
    const token = localStorage.getItem("admin_token");

    try {
      const response = await fetch(`${API_URL}/admin/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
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
        toast.success("Utilisateur créé avec succès");
        setNewUserName("");
        setNewUserEmail("");
        setNewUserPassword("");
        setNewUserRole("citizen");
        setNewUserCity("none");
        setCreateModalOpen(false);
        if (token) await loadStats(token);
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast.error(errorData.message || "Échec de la création");
      }
    } catch (error) {
      console.error("Erreur création utilisateur:", error);
      toast.error("Erreur lors de la création");
    } finally {
      setCreatingUser(false);
    }
  };

  const filteredUsers = !selectedFilter
    ? allUsers
    : allUsers.filter((u) => u.role === selectedFilter);

  const filterLabel =
    selectedFilter === "citizen"
      ? "Liste des citoyens"
      : selectedFilter === "municipal_admin"
        ? "Liste des administrateurs municipaux"
        : selectedFilter === "super_admin"
          ? "Liste des super administrateurs"
          : "Tous les utilisateurs";

  return (
    <SuperAdminLayout
      title="Gestion des utilisateurs"
      subtitle="Suivez les comptes et créez de nouveaux utilisateurs."
      icon={Users}
      eyebrow="Administration"
      showBackButton
      onBack={() => navigate("/superadmin/dashboard")}
      actions={
        <Button onClick={() => setCreateModalOpen(true)} className="gap-2">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Créer un utilisateur
        </Button>
      }
    >
      {loading ? (
        <AdminLoading label="Chargement des utilisateurs..." />
      ) : stats ? (
        <div className="space-y-8">
          <section>
            <StaggerContainer className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <StaggerItem>
                <StatCard title="Total utilisateurs" value={stats.totalUsers} icon={Users} color="blue" onClick={() => setSelectedFilter(null)} clickable active={selectedFilter === null} />
              </StaggerItem>
              <StaggerItem>
                <StatCard title="Citoyens" value={stats.citizens} icon={UserCheck} color="green" onClick={() => setSelectedFilter("citizen")} clickable active={selectedFilter === "citizen"} />
              </StaggerItem>
              <StaggerItem>
                <StatCard title="Admins municipaux" value={stats.municipalAdmins} icon={MapPin} color="indigo" onClick={() => setSelectedFilter("municipal_admin")} clickable active={selectedFilter === "municipal_admin"} />
              </StaggerItem>
              <StaggerItem>
                <StatCard title="Super admins" value={stats.superAdmins} icon={Shield} color="purple" onClick={() => setSelectedFilter("super_admin")} clickable active={selectedFilter === "super_admin"} />
              </StaggerItem>
            </StaggerContainer>
          </section>

          <section className="cf-card p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="cf-section-title">{filterLabel}</h2>
                <p className="text-sm text-muted-foreground">{filteredUsers.length} utilisateur{filteredUsers.length > 1 ? "s" : ""}</p>
              </div>
              {selectedFilter && (
                <Button variant="outline" size="sm" onClick={() => setSelectedFilter(null)} className="rounded-full">
                  Effacer le filtre
                </Button>
              )}
            </div>

            {filteredUsers.length === 0 ? (
              <AdminEmptyState icon={Users} title="Aucun utilisateur trouvé" description="Aucun utilisateur ne correspond à ce filtre." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border/60">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="px-4 py-3 font-semibold">Nom complet</th>
                      <th className="px-4 py-3 font-semibold">Email</th>
                      <th className="px-4 py-3 font-semibold">Ville</th>
                      <th className="px-4 py-3 font-semibold">Rôle</th>
                      <th className="px-4 py-3 font-semibold">Date d'inscription</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user, index) => (
                      <tr key={user.id} className={`border-t border-border/50 transition-colors hover:bg-muted/30 ${index % 2 === 0 ? "bg-card" : "bg-muted/10"}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                              {(user.full_name || "?").split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                            </span>
                            <span className="font-medium">{user.full_name || "Anonyme"}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                        <td className="px-4 py-3 text-muted-foreground">{user.city || "—"}</td>
                        <td className="px-4 py-3"><AdminRoleBadge role={user.role} /></td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {new Date(user.created_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      ) : (
        <AdminEmptyState icon={Users} title="Impossible de charger les utilisateurs" description="Veuillez réessayer plus tard." />
      )}

      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-md" aria-describedby="create-user-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" aria-hidden="true" />
              Créer un nouvel utilisateur
            </DialogTitle>
            <DialogDescription id="create-user-description">
              Remplissez le formulaire pour créer un nouveau compte utilisateur.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nom complet *</Label>
              <Input id="fullName" placeholder="Jean Dupont" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input id="email" type="email" placeholder="jean.dupont@example.com" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe *</Label>
              <Input id="password" type="password" placeholder="••••••••" value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Rôle *</Label>
              <Select value={newUserRole} onValueChange={setNewUserRole}>
                <SelectTrigger id="role"><SelectValue placeholder="Sélectionner un rôle" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="citizen">Citoyen</SelectItem>
                  <SelectItem value="municipal_admin">Admin municipal</SelectItem>
                  <SelectItem value="super_admin">Super admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">Ville (optionnel)</Label>
              <Select value={newUserCity} onValueChange={setNewUserCity}>
                <SelectTrigger id="city"><SelectValue placeholder="Sélectionner une ville" /></SelectTrigger>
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
            <Button variant="outline" onClick={() => setCreateModalOpen(false)} disabled={creatingUser}>Annuler</Button>
            <Button onClick={handleCreateUser} disabled={creatingUser || !newUserName || !newUserEmail || !newUserPassword}>
              {creatingUser ? "Création..." : "Créer l'utilisateur"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SuperAdminLayout>
  );
}
