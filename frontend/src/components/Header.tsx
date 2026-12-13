import { useEffect, useState } from "react";
import { Link } from "react-router";
import logo from "../assets/logo.png";
import { siteMenu } from "../data/content";
import { useSiteContent } from "../lib/useSiteContent";
import { useAuth } from "../lib/useAuth";
import { routes } from "../lib/routes";

function Chevron({ aberto }: { aberto: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={`h-3 w-3 transition-transform duration-200 ${aberto ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

export default function Header() {
  const { contato } = useSiteContent();
  const { user } = useAuth();
  const accountRoute = user?.perfil === "ADMINISTRADOR" ? routes.adminProfile : routes.profile;
  const [dropdownAberto, setDropdownAberto] = useState<string | null>(null);
  const [drawerAberto, setDrawerAberto] = useState(false);
  const [grupoAberto, setGrupoAberto] = useState<string | null>(null);
  const [comSombra, setComSombra] = useState(false);

  useEffect(() => {
    const aoRolar = () => setComSombra(window.scrollY > 8);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  useEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        setDropdownAberto(null);
        setDrawerAberto(false);
      }
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawerAberto ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerAberto]);

  const telefoneHref = contato.whatsappUrl.startsWith("http")
    ? contato.whatsappUrl
    : `tel:${contato.telefone.replace(/\D/g, "")}`;

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b border-marrom/10 bg-branco/95 backdrop-blur transition-shadow ${
          comSombra ? "shadow-[0_8px_30px_-12px_rgba(28,20,16,0.25)]" : ""
        }`}
      >
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Esquerda: logo */}
          <Link to="/" className="flex shrink-0 items-center" aria-label="Patinhas Unidas — início">
            <img
              src={logo}
              alt="Logo Patinhas Unidas"
              className="h-[75px] w-[75px] object-contain"
            />
          </Link>

          {/* Centro: menu principal estilo Anity */}
          <nav aria-label="Navegação principal" className="hidden lg:block">
            <ul className="flex items-center gap-6 whitespace-nowrap xl:gap-8">
              {siteMenu.map((item) => (
                <li
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => item.children && setDropdownAberto(item.label)}
                  onMouseLeave={() => item.children && setDropdownAberto((atual) => (atual === item.label ? null : atual))}
                >
                  {item.children ? (
                    <>
                      <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={dropdownAberto === item.label}
                        onClick={() => setDropdownAberto((atual) => (atual === item.label ? null : item.label))}
                        className={`flex items-center gap-1 py-2 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-terracota ${
                          dropdownAberto === item.label ? "text-terracota" : "text-preto/80 hover:text-terracota"
                        }`}
                      >
                        {item.label}
                        <Chevron aberto={dropdownAberto === item.label} />
                      </button>
                      {dropdownAberto === item.label && (
                        <>
                          <button
                            type="button"
                            aria-label="Fechar submenu"
                            tabIndex={-1}
                            onClick={() => setDropdownAberto(null)}
                            className="fixed inset-0 z-10 cursor-default bg-transparent"
                          />
                          <ul
                            role="menu"
                            aria-label={`Submenu ${item.label}`}
                            className="absolute top-full left-1/2 z-20 w-56 -translate-x-1/2 rounded-xl border border-marrom/10 bg-branco p-2 shadow-[0_24px_60px_-20px_rgba(28,20,16,0.35)]"
                          >
                            {item.children.map((sub) => (
                              <li key={`${sub.label}-${sub.href}`}>
                                <Link
                                  role="menuitem"
                                  to={sub.href}
                                  onClick={() => setDropdownAberto(null)}
                                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-preto/75 transition hover:bg-laranja-claro hover:text-terracota focus-visible:outline-2 focus-visible:outline-terracota"
                                >
                                  {sub.label}
                                  <span aria-hidden="true" className="text-terracota/60">
                                    →
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </>
                  ) : (
                    <Link
                      to={item.href}
                      className="block py-2 text-sm font-bold text-preto/80 transition hover:text-terracota"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Direita: contato + CTA, como no template */}
          <div className="flex shrink-0 items-center gap-4">

            <Link to={user ? accountRoute : routes.login} className="hidden rounded-full border border-marrom/20 px-4 py-2 text-sm font-bold text-marrom hover:bg-laranja-claro sm:inline-flex">
              {user ? "Minha conta" : "Entrar"}
            </Link>

            <Link
              to="/doacao"
              className="hidden items-center gap-2 rounded-full bg-terracota py-2 pr-2 pl-5 text-sm font-bold whitespace-nowrap text-white shadow transition hover:bg-terracota-dark sm:inline-flex"
            >
              Doe Agora
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20" aria-hidden="true">
                →
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerAberto(true)}
              aria-label="Abrir menu"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-preto transition hover:bg-laranja-claro lg:hidden"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M3 5.5h14M3 10h14M3 14.5h14" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Drawer mobile estilo Anity (overlay + painel lateral) */}
      <div className={`fixed inset-0 z-[60] lg:hidden ${drawerAberto ? "" : "pointer-events-none"}`} aria-hidden={!drawerAberto}>
        <div
          onClick={() => setDrawerAberto(false)}
          className={`absolute inset-0 bg-preto/50 transition-opacity duration-300 ${drawerAberto ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
          className={`absolute top-0 right-0 flex h-full w-[86%] max-w-sm flex-col bg-branco shadow-2xl transition-transform duration-300 ${
            drawerAberto ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-marrom/10 px-5 py-4">
            <Link to="/" onClick={() => setDrawerAberto(false)} className="flex items-center" aria-label="Patinhas Unidas — início">
              <img src={logo} alt="Logo Patinhas Unidas" className="h-[75px] w-[75px] object-contain" />
            </Link>
            <button
              type="button"
              onClick={() => setDrawerAberto(false)}
              aria-label="Fechar menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-preto transition hover:bg-laranja-claro"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="m4 4 8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>

          <nav aria-label="Navegação móvel" className="flex-1 overflow-y-auto px-3 py-4">
            <ul className="grid gap-1">
              {siteMenu.map((item) =>
                item.children ? (
                  <li key={item.label} className="overflow-hidden rounded-xl">
                    <button
                      type="button"
                      aria-expanded={grupoAberto === item.label}
                      onClick={() => setGrupoAberto((atual) => (atual === item.label ? null : item.label))}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                        grupoAberto === item.label ? "bg-laranja-claro text-terracota" : "text-preto/85 hover:bg-laranja-claro"
                      }`}
                    >
                      {item.label}
                      <Chevron aberto={grupoAberto === item.label} />
                    </button>
                    <div className={`grid transition-all duration-200 ${grupoAberto === item.label ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                      <ul className="min-h-0 overflow-hidden">
                        {item.children.map((sub) => (
                          <li key={`${sub.label}-${sub.href}`}>
                            <Link
                              to={sub.href}
                              onClick={() => setDrawerAberto(false)}
                              className="block rounded-lg py-2 pr-3 pl-6 text-sm font-medium text-preto/70 transition hover:bg-laranja-claro hover:text-terracota"
                            >
                              {sub.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ) : (
                  <li key={item.label}>
                    <Link
                      to={item.href}
                      onClick={() => setDrawerAberto(false)}
                      className="block rounded-xl px-3 py-2.5 text-sm font-bold text-preto/85 transition hover:bg-laranja-claro hover:text-terracota"
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </nav>

          <div className="space-y-3 border-t border-marrom/10 px-5 py-4">
            <Link to={user ? accountRoute : routes.login} onClick={() => setDrawerAberto(false)} className="block rounded-full border border-marrom/20 px-4 py-3 text-center text-sm font-bold text-marrom">
              {user ? "Minha conta" : "Entrar na minha conta"}
            </Link>
            <a href={telefoneHref} target="_blank" rel="noreferrer" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-laranja-claro text-terracota">
                <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 4.5c0 8 7 13.5 12.5 13.5l1.5-3-3.5-2-1.5 1.5c-2-.8-4.2-3-5-5L8.5 8 6.5 4.5 3 4.5Z" />
                </svg>
              </span>
              <span className="leading-tight">
                <span className="block text-[11px] font-medium text-preto/50">Fale conosco</span>
                <span className="block text-sm font-extrabold text-preto">{contato.whatsappLabel}</span>
              </span>
            </a>
            <Link
              to="/doacao"
              onClick={() => setDrawerAberto(false)}
              className="flex items-center justify-center gap-2 rounded-full bg-terracota px-4 py-3 text-sm font-bold text-white transition hover:bg-terracota-dark"
            >
              Doe Agora <span aria-hidden="true">→</span>
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
