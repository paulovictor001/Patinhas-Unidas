import type { Imagem } from "../data/content";

export type HeroAcaoIcone = "pata" | "whatsapp" | "seta";

export interface HeroAcao {
  href: string;
  label: string;
  icone: HeroAcaoIcone;
  /** Abre em outra aba (links externos, como WhatsApp). */
  externo?: boolean;
}

interface PageHeroProps {
  id: string;
  selo: string;
  titulo: string;
  destaque: string;
  descricao: string;
  topicos: string[];
  imagem?: Imagem;
  imagemAlt: string;
  cartaoRotulo: string;
  cartaoTexto: string;
  acoes: HeroAcao[];
}

const botaoPrimario =
  "inline-flex items-center justify-center gap-2 rounded-full bg-terracota px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota";

const botaoSecundario =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-marrom bg-branco px-6 py-3 text-sm font-extrabold text-marrom transition hover:bg-marrom hover:text-creme focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom";

function PawIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <ellipse cx="12" cy="16.4" rx="5" ry="4.1" />
      <circle cx="5.6" cy="10.8" r="2.1" />
      <circle cx="9.4" cy="7.2" r="2.1" />
      <circle cx="14.6" cy="7.2" r="2.1" />
      <circle cx="18.4" cy="10.8" r="2.1" />
    </svg>
  );
}

function Icone({ nome, className = "h-5 w-5" }: { nome: HeroAcaoIcone | "check"; className?: string }) {
  const base = {
    "aria-hidden": true,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  };

  switch (nome) {
    case "pata":
      return <PawIcon className={className} />;
    case "whatsapp":
      return (
        <svg {...base}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case "seta":
      return (
        <svg {...base}>
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      );
    case "check":
      return (
        <svg {...base}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );
    default:
      return null;
  }
}

export default function PageHero({
  id,
  selo,
  titulo,
  destaque,
  descricao,
  topicos,
  imagem,
  imagemAlt,
  cartaoRotulo,
  cartaoTexto,
  acoes,
}: PageHeroProps) {
  return (
    <section aria-labelledby={id} className="relative overflow-hidden bg-creme">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-laranja-claro blur-3xl"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-terracota/20 bg-branco px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-terracota uppercase shadow-sm">
            <PawIcon className="h-4 w-4" />
            {selo}
          </p>
          <h1
            id={id}
            className="mt-5 text-3xl font-extrabold tracking-tight text-preto sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]"
          >
            {titulo}{" "}
            <span className="block text-terracota sm:inline">{destaque}</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-preto/70 sm:text-lg">
            {descricao}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {acoes.map((acao, indice) => (
              <a
                key={acao.label}
                href={acao.href}
                target={acao.externo ? "_blank" : undefined}
                rel={acao.externo ? "noreferrer" : undefined}
                className={indice === 0 ? botaoPrimario : botaoSecundario}
              >
                <Icone nome={acao.icone} className="h-4.5 w-4.5" />
                {acao.label}
              </a>
            ))}
          </div>
          <ul className="mt-7 grid gap-2.5">
            {topicos.map((topico) => (
              <li key={topico} className="flex items-center gap-2.5 text-sm font-semibold text-preto/70">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-terracota/10 text-terracota">
                  <Icone nome="check" className="h-3 w-3" />
                </span>
                {topico}
              </li>
            ))}
          </ul>
        </div>

        {imagem && (
          <div className="relative pb-6 sm:pb-8">
            <img
              src={imagem.src}
              alt={imagem.alt ?? imagemAlt}
              className="aspect-[4/3] w-full rounded-3xl border border-marrom/10 bg-branco object-cover shadow-xl"
            />
            <div className="absolute right-4 -bottom-2 left-4 rounded-2xl border border-marrom/10 bg-branco/95 p-4 shadow-lg backdrop-blur sm:right-auto sm:left-6 sm:max-w-xs">
              <p className="flex items-center gap-2 text-[11px] font-extrabold tracking-widest text-terracota uppercase">
                <PawIcon className="h-4 w-4" />
                {cartaoRotulo}
              </p>
              <p className="mt-1 text-sm font-semibold text-preto">{cartaoTexto}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
