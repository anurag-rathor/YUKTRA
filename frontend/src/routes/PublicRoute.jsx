import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/common/Loader";

export default function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <Loader fullPage text="Loading YUKTRA…" />;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
