import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Mail, MapPin } from "lucide-react";
import { toast } from "sonner";
import { SuperAdminLayout } from "@/components/superadmin/SuperAdminLayout";
import { AdminEmptyState, AdminLoading, AdminRoleBadge } from "@/components/superadmin/SuperAdminUI";
import { ScrollReveal } from "@/components/animations/ScrollReveal";

interface MunicipalAdmin {
  id: string;
  email: string;
  full_name?: string;
  created_at: string;
  city?: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function SuperAdminMunicipalAdmins() {
  const navigate = useNavigate();
  const [admins, setAdmins] = useState<MunicipalAdmin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    const role = localStorage.getItem("admin_role");

    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }

    const loadAdmins = async () => {
      try {
        const response = await fetch(`${API_URL}/admin/users/municipal-admins`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          setAdmins(await response.json());
        } else {
          toast.error("Impossible de charger les administrateurs municipaux");
        }
      } catch (error) {
        console.error("Erreur chargement admins:", error);
        toast.error("Erreur de connexion au serveur");
      } finally {
        setLoading(false);
      }
    };

    loadAdmins();
  }, [navigate]);

  return (
    <SuperAdminLayout
      title="Administrateurs municipaux"
      subtitle={`${admins.length} admin${admins.length > 1 ? "s" : ""} inscrit${admins.length > 1 ? "s" : ""}`}
      icon={MapPin}
      eyebrow="Gestion des utilisateurs"
      showBackButton
      onBack={() => navigate("/superadmin/utilisateurs")}
    >
      {loading ? (
        <AdminLoading label="Chargement des administrateurs..." />
      ) : admins.length === 0 ? (
        <AdminEmptyState
          icon={MapPin}
          title="Aucun administrateur municipal"
          description="Les administrateurs municipaux inscrits apparaîtront ici."
        />
      ) : (
        <section>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {admins.map((admin, idx) => (
              <ScrollReveal key={admin.id} delay={idx * 50}>
                <article className="cf-card cf-card-hover h-full p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <MapPin className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{admin.full_name || "Anonyme"}</p>
                        <p className="truncate text-sm text-muted-foreground">{admin.email}</p>
                      </div>
                    </div>
                    <AdminRoleBadge role="municipal_admin" />
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="truncate">{admin.email}</span>
                    </div>
                    {admin.city && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span className="truncate">{admin.city}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>{new Date(admin.created_at).toLocaleDateString("fr-FR")}</span>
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
