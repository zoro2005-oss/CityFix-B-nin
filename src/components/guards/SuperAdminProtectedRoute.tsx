import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import SuperAdminLogin from "@/pages/superadmin/Login";

export function SuperAdminProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useSuperAdminAuth();

  if (loading) return null;

  // Pas connecté en tant qu'admin → affiche login admin (pas de redirection)
  if (!isAuthenticated) return <SuperAdminLogin />;

  return <>{children}</>;
}
