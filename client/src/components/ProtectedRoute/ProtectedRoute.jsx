import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

/**
 * Rutas protegidas que requieren autenticacion.
 */
export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  // Conserva la ruta solicitada para que Login pueda volver a ella tras iniciar sesión.
  const location = useLocation();

  if (loading) return <p style={{ padding: "2rem" }}>Cargando…</p>;
  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/login" replace state={{ from: location }} />;
}