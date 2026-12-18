import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { MapPin, Plus, X } from "lucide-react";
import { routes } from "../lib/routes";
import { useAuth } from "../lib/useAuth";

const DISMISS_KEY = "patinhas:aviso-endereco";

function readDismissed() {
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function persistDismissed() {
  try {
    window.sessionStorage.setItem(DISMISS_KEY, "1");
  } catch {
    // Armazenamento indisponível: o aviso apenas não fica oculto entre navegações.
  }
}

function clearDismissed() {
  try {
    window.sessionStorage.removeItem(DISMISS_KEY);
  } catch {
    // Armazenamento indisponível: nada a limpar.
  }
}

export default function AddressRequiredNotice() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(readDismissed);
  const isAdmin = user?.perfil === "ADMINISTRADOR";
  const addressRoute = isAdmin ? routes.adminEditProfile : routes.editProfile;
  const onAddressPage = pathname === routes.editProfile || pathname === routes.adminEditProfile;
  const onAnimalFormPage = pathname === routes.newAnimal
    || pathname === routes.adminNewAnimal
    || /^\/(?:minha-conta|admin)\/animais\/[^/]+\/editar$/.test(pathname);

  useEffect(() => {
    if (!user?.tem_endereco) return;
    clearDismissed();
    setDismissed(false);
  }, [user?.tem_endereco]);

  const userId = user?.id;
  const hasAddress = user?.tem_endereco;

  useEffect(() => {
    if (!onAnimalFormPage || !userId || hasAddress) return;
    clearDismissed();
    setDismissed(false);
  }, [onAnimalFormPage, userId, hasAddress]);

  if (!user || user.tem_endereco || dismissed || onAddressPage) return null;

  function dismiss() {
    persistDismissed();
    setDismissed(true);
  }

  return (
    <aside
      role="dialog"
      aria-labelledby="address-notice-title"
      aria-describedby="address-notice-description"
      className="fixed inset-x-4 bottom-4 z-30 flex items-start gap-4 rounded-2xl border-2 border-laranja bg-marrom p-5 pr-12 text-white shadow-2xl motion-safe:animate-[step-enter-next_260ms_ease-out_both] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[26rem] sm:p-6 sm:pr-14"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-laranja text-preto">
        <MapPin size={24} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-extrabold tracking-wide text-laranja uppercase">Ação necessária</p>
        <h2 id="address-notice-title" className="heading-card mt-1 text-white">Cadastre um endereço para continuar</h2>
        <p id="address-notice-description" className="mt-2 text-sm leading-relaxed text-white/85">
          Você precisa de um endereço salvo para indicar onde o animal está ao criar um anúncio.
        </p>
        <Link
          to={`${addressRoute}#enderecos`}
          className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-laranja px-5 py-2.5 text-sm font-extrabold text-preto transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Plus size={18} aria-hidden="true" /> Adicionar endereço
        </Link>
      </div>
      <button
        type="button"
        aria-label="Fechar aviso sobre endereço"
        onClick={dismiss}
        className="absolute right-2 top-2 rounded-lg p-2 text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <X size={20} aria-hidden="true" />
      </button>
    </aside>
  );
}
