import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}

const cardClass =
  "group block rounded-2xl border border-marrom/10 bg-branco p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-terracota/30 hover:shadow-md";

const badgeClass =
  "mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-terracota/10 text-terracota transition group-hover:bg-terracota group-hover:text-white";

export default function Contato() {
  const { contato, pagina } = useSiteContent();

  return (
    <section id="contato" className="scroll-mt-20 bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          title={pagina.contatoTitulo}
          description={pagina.contatoDescricao}
        />
        <div className="grid gap-4 md:grid-cols-3">
          <a
            href={contato.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className={cardClass}
          >
            <span aria-hidden="true" className={badgeClass}>
              <InstagramIcon />
            </span>
            <p className="text-xs font-extrabold uppercase tracking-widest text-terracota">
              Instagram (principal)
            </p>
            <p className="mt-2 font-extrabold text-preto">{contato.instagramLabel}</p>
            <p className="mt-1 text-sm text-preto/60">
              Adoção, pedidos de ajuda e denúncias.
            </p>
          </a>
          <a
            href={contato.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className={cardClass}
          >
            <span aria-hidden="true" className={badgeClass}>
              <WhatsAppIcon />
            </span>
            <p className="text-xs font-extrabold uppercase tracking-widest text-terracota">
              WhatsApp / Telefone
            </p>
            <p className="mt-2 font-extrabold text-preto">{contato.whatsappLabel}</p>
            <p className="mt-1 text-sm text-preto/60">
              Atendimento e envio de comprovantes.
            </p>
          </a>
          <a href={`mailto:${contato.email}`} className={cardClass}>
            <span aria-hidden="true" className={badgeClass}>
              <MailIcon />
            </span>
            <p className="text-xs font-extrabold uppercase tracking-widest text-terracota">
              Email
            </p>
            <p className="mt-2 break-all font-extrabold text-preto">{contato.email}</p>
            <p className="mt-1 text-sm text-preto/60">
              Parcerias e informações gerais.
            </p>
          </a>
        </div>
      </div>
    </section>
  );
}
