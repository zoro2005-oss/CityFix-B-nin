import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";

export default function MunicipalRoute() {
  const { isAuthenticated, loading } = useMunicipalAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/municipal/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
