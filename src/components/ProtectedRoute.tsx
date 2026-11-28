import { Navigate, Outlet } from "react-router-dom";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

export default function ProtectedRoute() {
  const { user, loading } = useCitizenAuth();

  if (loading) return null;

  if (!user) return <Navigate to="/connexion" replace />;

  return <Outlet />;
}
