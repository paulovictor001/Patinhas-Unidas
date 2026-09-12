import { Link } from "react-router";
import logo from "../assets/logo.png";
import { contato, navItems } from "../data/content";

export default function Footer() {
  return (
    <footer className="bg-marrom-dark text-creme">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <img
              src={logo}
              alt="Logo Patinhas Unidas PP"
              className="h-10 w-10 rounded-full bg-white object-cover"
            />
            <p className="font-extrabold">Patinhas Unidas PP</p>
          </div>
          <p className="text-sm text-creme/70">
            Resgate, cuidado e adoção responsável. (textos fictícios para validação
            do layout)
          </p>
        </div>

        <nav aria-label="Seções do site">
          <p className="mb-3 text-sm font-bold uppercase tracking-wide text-laranja">
            Seções
          </p>
          <ul className="grid gap-2 text-sm">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link to={`/${item.href}`} className="text-creme/80 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="mb-3 text-sm font-bold uppercase tracking-wide text-laranja">
            Contato
          </p>
          <ul className="grid gap-2 text-sm text-creme/80">
            <li>
              <a href={contato.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-white">
                Instagram: {contato.instagramLabel}
              </a>
            </li>
            <li>
              <a href={contato.whatsappUrl} target="_blank" rel="noreferrer" className="hover:text-white">
                WhatsApp: {contato.whatsappLabel}
              </a>
            </li>
            <li>{contato.email}</li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-bold uppercase tracking-wide text-laranja">
            Doação
          </p>
          <p className="text-sm text-creme/80">
            Chave Pix (fictícia): <br />
            <span className="font-mono text-xs">{contato.pixChave}</span>
          </p>
          <Link
            to="/#doacao"
            className="mt-3 inline-block rounded-full bg-terracota px-4 py-2 text-sm font-bold text-white hover:bg-terracota-dark"
          >
            Como doar
          </Link>
        </div>
      </div>

      <div className="border-t border-creme/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-center text-xs text-creme/60 sm:px-6">
          © {new Date().getFullYear()} Patinhas Unidas PP — Site institucional (Etapa 1,
          conteúdo fictício). Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
