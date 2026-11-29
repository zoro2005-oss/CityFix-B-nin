import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Mail, Shield, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { SuperAdminLayout } from "@/components/superadmin/SuperAdminLayout";
import { AdminEmptyState, AdminLoading } from "@/components/superadmin/SuperAdminUI";
import { ScrollReveal } from "@/components/animations/ScrollReveal";

interface User {
  id: string;
  email: string;
  full_name?: string;
  created_at: string;
  city?: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function SuperAdminCitoyens() {
  const navigate = useNavigate();
  const [citizens, setCitizens] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    const role = localStorage.getItem("admin_role");

    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }

    const loadCitizens = async () => {
      try {
        const response = await fetch(`${API_URL}/admin/users/citizens`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          setCitizens(await response.json());
        } else {
          toast.error("Impossible de charger les citoyens");
        }
      } catch (error) {
        console.error("Erreur chargement citoyens:", error);
        toast.error("Erreur de connexion au serveur");
      } finally {
        setLoading(false);
      }
    };

    loadCitizens();
  }, [navigate]);

  return (
    <SuperAdminLayout
      title="Citoyens inscrits"
      subtitle={`${citizens.length} citoyen${citizens.length !== 1 ? "s" : ""} inscrit${citizens.length !== 1 ? "s" : ""}`}
      icon={UserCheck}
      eyebrow="Gestion des utilisateurs"
      showBackButton
      onBack={() => navigate("/superadmin/utilisateurs")}
    >
      {loading ? (
        <AdminLoading label="Chargement des citoyens..." />
      ) : citizens.length === 0 ? (
        <AdminEmptyState
          icon={UserCheck}
          title="Aucun citoyen inscrit"
          description="Les citoyens inscrits apparaîtront ici."
        />
      ) : (
        <section>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {citizens.map((citizen, idx) => (
              <ScrollReveal key={citizen.id} delay={idx * 50}>
                <article className="cf-card cf-card-hover h-full p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <UserCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{citizen.full_name || "Anonyme"}</p>
                      <p className="truncate text-sm text-muted-foreground">{citizen.email}</p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="truncate">{citizen.email}</span>
                    </div>
                    {citizen.city && (
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span className="truncate">{citizen.city}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>{new Date(citizen.created_at).toLocaleDateString("fr-FR")}</span>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}
    </SuperAdminLayout>
  );
}
