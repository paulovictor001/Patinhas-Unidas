import { useState } from "react";
import { Link } from "react-router";
import logo from "../assets/logo.png";
import { navItems } from "../data/content";

export default function Header() {
  const [aberto, setAberto] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-marrom/10 bg-creme/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/#inicio" className="flex items-center gap-2">
          <img
            src={logo}
            alt="Patinhas Unidas PP — cachorro e gato"
            className="h-10 w-10 rounded-full bg-white object-cover ring-1 ring-marrom/15"
          />
          <span className="text-base font-extrabold tracking-tight text-preto">
            Patinhas <span className="text-terracota">Unidas</span>
          </span>
        </Link>

        <nav aria-label="Navegação principal" className="hidden items-center gap-5 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={`/${item.href}`}
              className="text-sm font-medium text-preto/70 transition hover:text-terracota"
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/#doacao"
            className="rounded-full bg-terracota px-4 py-2 text-sm font-bold text-white shadow transition hover:bg-terracota-dark"
          >
            Doe
          </Link>
        </nav>

        <button
          type="button"
          className="rounded-lg border border-marrom/20 px-3 py-2 text-sm font-bold text-marrom lg:hidden"
          aria-expanded={aberto}
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? "Fechar" : "Menu"}
        </button>
      </div>

      {aberto && (
        <nav
          aria-label="Navegação móvel"
          className="border-t border-marrom/10 bg-creme px-4 py-3 lg:hidden"
        >
          <ul className="grid gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  to={`/${item.href}`}
                  onClick={() => setAberto(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-preto/80 hover:bg-laranja-claro"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/#doacao"
                onClick={() => setAberto(false)}
                className="mt-1 block rounded-lg bg-terracota px-3 py-2 text-center text-sm font-bold text-white"
              >
                Doe agora
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
