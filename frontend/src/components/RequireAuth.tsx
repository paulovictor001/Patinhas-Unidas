import { Navigate, Outlet } from "react-router";
import { useAuth } from "../lib/useAuth";
import { routes } from "../lib/routes";

export default function RequireAuth({ admin = false }: { admin?: boolean }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="mx-auto max-w-6xl px-4 py-16 text-preto/70" role="status">Carregando sua conta…</p>;
  if (!user) return <Navigate to={routes.login} replace />;
  if (admin && user.perfil !== "ADMINISTRADOR") return <Navigate to={routes.profile} replace />;
  return <Outlet />;
}
