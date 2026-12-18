import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { EyeOff, LogOut, Menu, PawPrint, Plus, ShieldCheck, UserRound, Users, X } from "lucide-react";
import { routes } from "../lib/routes";
import { useAuth } from "../lib/useAuth";
import { useToast } from "../lib/useToast";
import AddressRequiredNotice from "./AddressRequiredNotice";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
    isActive ? "bg-white/15 text-white" : "text-white/80 hover:bg-white/10 hover:text-white"
  }`;

export default function AccountPanelLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAdmin = user?.perfil === "ADMINISTRADOR";
  const profileRoute = isAdmin ? routes.adminProfile : routes.profile;
  const animalRoute = isAdmin ? routes.adminNewAnimal : routes.newAnimal;

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSidebarOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen]);

  async function signOut() {
    try {
      await logout();
      notify("success", "Você saiu da sua conta.");
    } catch {
      notify("error", "Não foi possível encerrar a sessão. Tente novamente.");
    } finally { navigate(routes.home); }
  }

  return (
    <div className="min-h-screen bg-creme lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <div className="px-4 pt-4 sm:px-6 lg:hidden">
        <button
          type="button"
          aria-label="Abrir navegação do painel"
          aria-expanded={sidebarOpen}
          aria-controls="account-panel-sidebar"
          onClick={() => setSidebarOpen(true)}
          className="flex size-12 items-center justify-center rounded-xl bg-marrom text-white shadow-lg hover:bg-marrom-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom"
        >
          <Menu size={22} aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        aria-label="Fechar navegação"
        aria-hidden={!sidebarOpen}
        tabIndex={sidebarOpen ? 0 : -1}
        onClick={() => setSidebarOpen(false)}
        className={`fixed inset-0 z-40 bg-preto/50 transition-opacity duration-[400ms] ease-in-out motion-reduce:transition-none lg:hidden ${sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        id="account-panel-sidebar"
        aria-label="Navegação do painel"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(20rem,85vw)] flex-col overflow-y-auto bg-marrom p-4 text-white shadow-2xl transition-[transform,opacity,visibility] duration-[400ms] ease-in-out motion-reduce:transition-none sm:p-5 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-auto lg:translate-x-0 lg:p-6 lg:shadow-none lg:visible ${sidebarOpen ? "visible translate-x-0 opacity-100" : "invisible -translate-x-full opacity-0 lg:translate-x-0 lg:opacity-100"}`}
      >
        <div className="mb-5 border-b border-white/15 px-3 pb-5 lg:mb-8">
          <p className="text-lg font-extrabold">Patinhas Unidas</p>
          <p className="mt-1 text-sm text-white/70">{isAdmin ? "Painel administrativo" : "Minha conta"}</p>
          <button type="button" aria-label="Fechar navegação" onClick={() => setSidebarOpen(false)} className="absolute right-4 top-4 rounded-lg p-2 text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Navegação do painel" className="grid gap-1">
          {isAdmin && <NavLink to={routes.contributors} className={linkClass}><Users size={18} aria-hidden="true" /> Usuários</NavLink>}
          {isAdmin && <NavLink to={routes.adminApprovals} className={linkClass}><ShieldCheck size={18} aria-hidden="true" /> Aprovar anúncios</NavLink>}
          {isAdmin && <NavLink to={routes.adminModeration} className={linkClass}><EyeOff size={18} aria-hidden="true" /> Moderar anúncios</NavLink>}
          {isAdmin && <NavLink to={routes.adminAnimals} className={linkClass}><PawPrint size={18} aria-hidden="true" /> Animais cadastrados</NavLink>}
          {isAdmin && <NavLink to={routes.adminCreatedAnimals} className={linkClass}><PawPrint size={18} aria-hidden="true" /> Animais do administrativo</NavLink>}
          <NavLink to={profileRoute} className={linkClass}><UserRound size={18} aria-hidden="true" /> Meu perfil</NavLink>
          {!isAdmin && <NavLink to={routes.myAnimals} end className={linkClass}><PawPrint size={18} aria-hidden="true" /> Meus animais</NavLink>}
          <NavLink to={animalRoute} className={linkClass}><Plus size={18} aria-hidden="true" /> Cadastrar animal</NavLink>
        </nav>
        <button type="button" onClick={signOut} className="mt-4 flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:mt-auto">
          <LogOut size={18} aria-hidden="true" /> Sair
        </button>
      </aside>
      <div className="min-w-0">
        <AddressRequiredNotice />
        <Outlet />
      </div>
    </div>
  );
}
