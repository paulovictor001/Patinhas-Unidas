import SectionHeading from "../components/SectionHeading";
import { useSiteContent, whatsappDenunciaUrl } from "../lib/useSiteContent";

const iconesSecoes = ["mapa", "info", "relogio", "pata", "usuario", "camera", "usuario"];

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

function Icone({ nome, className = "h-5 w-5" }: { nome: string; className?: string }) {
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
    case "escudo":
      return (
        <svg {...base}>
          <path d="M12 3l7 3v5c0 4.4-2.9 8.3-7 9.5-4.1-1.2-7-5.1-7-9.5V6l7-3z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "megafone":
      return (
        <svg {...base}>
          <path d="M3 11v2a1 1 0 0 0 1 1h2l4 3V7L6 10H4a1 1 0 0 0-1 1z" />
          <path d="M14 8a5 5 0 0 1 0 8" />
          <path d="M17 5a9 9 0 0 1 0 14" />
        </svg>
      );
    case "documento":
      return (
        <svg {...base}>
          <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8l-5-5z" />
          <path d="M14 3v5h5M8 13h8M8 17h5" />
        </svg>
      );
    case "delegacia":
      return (
        <svg {...base}>
          <path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6" />
          <path d="M9 10h.01M15 10h.01" />
        </svg>
      );
    case "balanca":
      return (
        <svg {...base}>
          <path d="M12 3v18M8 21h8M5 7h14" />
          <path d="m7 7-3 6h6L7 7zm10 0-3 6h6l-3-6z" />
        </svg>
      );
    case "predio":
      return (
        <svg {...base}>
          <path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11" />
          <path d="M8 8h3M8 12h3M8 16h3" />
        </svg>
      );
    case "coracao":
      return (
        <svg {...base}>
          <path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
        </svg>
      );
    case "pata":
      return <PawIcon className={className} />;
    case "alerta":
      return (
        <svg {...base}>
          <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
          <path d="M12 9v4M12 17h.01" />
        </svg>
      );
    case "check":
      return (
        <svg {...base}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );
    case "download":
      return (
        <svg {...base}>
          <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg {...base}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...base}>
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <path d="M17.5 6.5h.01" />
        </svg>
      );
    case "telefone":
      return (
        <svg {...base}>
          <path d="M3 4.5c0 8 7 13.5 12.5 13.5l1.5-3-3.5-2-1.5 1.5c-2-.8-4.2-3-5-5L8.5 8 6.5 4.5 3 4.5Z" />
        </svg>
      );
    case "seta":
      return (
        <svg {...base}>
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      );
    case "info":
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
      );
    case "mapa":
      return (
        <svg {...base}>
          <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "camera":
      return (
        <svg {...base}>
          <path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
      );
    case "relogio":
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "usuario":
      return (
        <svg {...base}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      );
    default:
      return null;
  }
}

export default function DenunciasPage() {
  const { contato, paginaDenuncias: pagina } = useSiteContent();
  const ajudaUrl = whatsappDenunciaUrl(contato.whatsappNumero, pagina.ajudaMensagem);

  return (
    <div className="bg-creme">
      {/* Hero */}
      <section aria-labelledby="denuncias-titulo" className="relative overflow-hidden bg-creme">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-laranja-claro blur-3xl"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-terracota/20 bg-branco px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-terracota uppercase shadow-sm">
              <PawIcon className="h-4 w-4" />
              {pagina.heroSelo}
            </p>
            <h1
              id="denuncias-titulo"
              className="mt-5 text-3xl font-extrabold tracking-tight text-preto sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]"
            >
              {pagina.heroTitulo}{" "}
              <span className="block text-terracota sm:inline">{pagina.heroDestaque}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-preto/70 sm:text-lg">
              {pagina.heroDescricao}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={pagina.checklistArquivo} download className={botaoPrimario}>
                <Icone nome="download" className="h-4.5 w-4.5" />
                {pagina.checklistBotao}
              </a>
              <a
                href={ajudaUrl}
                target="_blank"
                rel="noreferrer"
                className={botaoSecundario}
              >
                <Icone nome="whatsapp" className="h-4.5 w-4.5" />
                {pagina.ajudaBotao}
              </a>
            </div>
            <ul className="mt-7 grid gap-2.5">
              {pagina.heroTopicos.map((topico) => (
                <li key={topico} className="flex items-center gap-2.5 text-sm font-semibold text-preto/70">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-terracota/10 text-terracota">
                    <Icone nome="check" className="h-3 w-3" />
                  </span>
                  {topico}
                </li>
              ))}
            </ul>
          </div>

          {pagina.heroImagem && (
            <div className="relative pb-6 sm:pb-8">
              <img
                src={pagina.heroImagem.src}
                alt={pagina.heroImagem.alt ?? "Animal resgatado pela Patinhas Unidas"}
                className="aspect-[4/3] w-full rounded-3xl border border-marrom/10 bg-branco object-cover shadow-xl"
              />
              <div className="absolute right-4 -bottom-2 left-4 rounded-2xl border border-marrom/10 bg-branco/95 p-4 shadow-lg backdrop-blur sm:right-auto sm:left-6 sm:max-w-xs">
                <p className="flex items-center gap-2 text-[11px] font-extrabold tracking-widest text-terracota uppercase">
                  <PawIcon className="h-4 w-4" />
                  Proteção animal
                </p>
                <p className="mt-1 text-sm font-semibold text-preto">
                  Denunciar com segurança é um gesto de empatia.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Faixa de emergência */}
      <section aria-label="Emergência" className="border-y border-laranja/30 bg-laranja-claro">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <p className="flex items-center gap-2.5 text-sm font-semibold text-marrom-dark">
            <Icone nome="alerta" className="h-5 w-5 shrink-0 text-terracota" />
            Em situação de risco imediato, ligue para a Polícia Militar.
          </p>
          <a
            href="tel:190"
            className="inline-flex items-center gap-2 rounded-full bg-terracota px-4 py-2 text-sm font-extrabold text-white shadow-sm transition hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
          >
            <Icone nome="telefone" className="h-4 w-4" />
            Ligar 190
          </a>
        </div>
      </section>

      {/* Por que denunciar */}
      <section aria-label={pagina.porQueTitulo} className="bg-branco">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading title={pagina.porQueTitulo} description={pagina.porQueDescricao} />
          <div className="grid gap-5 md:grid-cols-3">
            {pagina.porQueCartoes.map((cartao) => (
              <article
                key={cartao.titulo}
                className="rounded-2xl border border-marrom/10 bg-creme/60 p-6 transition hover:-translate-y-0.5 hover:border-terracota/25 hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-terracota/10 text-terracota">
                  <Icone nome={cartao.icone} className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-preto">{cartao.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-preto/70">{cartao.descricao}</p>
              </article>
            ))}
          </div>

          <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-terracota/20 bg-laranja-claro p-6 text-center sm:p-8">
            <PawIcon className="mx-auto h-8 w-8 text-terracota" />
            <p className="mt-3 text-lg font-extrabold text-terracota-dark sm:text-xl">
              “{pagina.porQueDestaque}”
            </p>
            <p className="mt-3 text-sm leading-relaxed text-preto/70">{pagina.porQueComplemento}</p>
          </div>
        </div>
      </section>

      {/* Canais */}
      <section aria-label={pagina.canaisTitulo} className="bg-creme">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading title={pagina.canaisTitulo} description={pagina.canaisDescricao} />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pagina.canais.map((canal) => (
              <article
                key={canal.titulo}
                className="flex h-full flex-col rounded-2xl border border-marrom/10 bg-branco p-5 shadow-sm transition hover:border-terracota/30 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-terracota/10 text-terracota">
                    <Icone nome={canal.icone} className="h-5.5 w-5.5" />
                  </span>
                  <span className="max-w-[62%] rounded-full bg-laranja-claro px-3 py-1 text-right text-[11px] font-extrabold text-terracota">
                    {canal.contato}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-extrabold text-preto">{canal.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-preto/70">{canal.descricao}</p>
                <p className="mt-3 rounded-xl bg-creme p-3 text-xs leading-relaxed text-preto/60">
                  <span className="font-extrabold text-preto/80">Quando usar: </span>
                  {canal.quandoUsar}
                </p>
                {canal.telefone && (
                  <a
                    href={`tel:${canal.telefone}`}
                    className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-extrabold text-terracota hover:text-terracota-dark"
                  >
                    <Icone nome="telefone" className="h-4 w-4" />
                    Ligar {canal.contato}
                    <Icone nome="seta" className="h-3.5 w-3.5" />
                  </a>
                )}
              </article>
            ))}
          </div>

          <div className="mx-auto mt-6 flex max-w-3xl items-start gap-3 rounded-2xl border border-marrom/10 bg-branco/70 p-4 text-sm leading-relaxed text-preto/60">
            <Icone nome="info" className="mt-0.5 h-5 w-5 shrink-0 text-terracota" />
            <p>{pagina.canaisAviso}</p>
          </div>
        </div>
      </section>

      {/* Passo a passo */}
      <section aria-label={pagina.passosTitulo} className="bg-branco">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading title={pagina.passosTitulo} description={pagina.passosDescricao} />
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {pagina.passos.map((passo, indice) => (
              <li
                key={passo.titulo}
                className="relative rounded-2xl border border-marrom/10 bg-creme/60 p-5 pt-8"
              >
                <span className="absolute -top-4 left-5 flex h-9 w-9 items-center justify-center rounded-full bg-terracota text-sm font-extrabold text-white shadow-sm ring-4 ring-branco">
                  {indice + 1}
                </span>
                <h3 className="text-base font-extrabold text-preto">{passo.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-preto/70">{passo.descricao}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Informações + checklist */}
      <section aria-label={pagina.informacoesTitulo} className="bg-creme">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading
            title={pagina.informacoesTitulo}
            description={pagina.informacoesDescricao}
          />

          <p className="mx-auto mb-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-laranja/40 bg-laranja-claro p-4 text-sm leading-relaxed text-preto/75">
            <Icone nome="info" className="mt-0.5 h-5 w-5 shrink-0 text-terracota" />
            {pagina.informacoesNota}
          </p>

          <div className="grid gap-8 lg:grid-cols-[1.35fr_0.85fr] lg:items-start">
            <div className="grid gap-4 sm:grid-cols-2">
              {pagina.informacoesSecoes.map((secao, indice) => (
                <article
                  key={secao.titulo}
                  className="rounded-2xl border border-marrom/10 bg-branco p-5 shadow-sm"
                >
                  <h3 className="flex items-center gap-2 text-sm font-extrabold text-preto">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-terracota/10 text-terracota">
                      <Icone nome={iconesSecoes[indice] ?? "info"} className="h-4 w-4" />
                    </span>
                    {secao.titulo}
                  </h3>
                  <ul className="mt-3 grid gap-2">
                    {secao.itens.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed text-preto/70"
                      >
                        <Icone nome="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracota" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <aside aria-label={pagina.checklistTitulo} className="lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-3xl border border-marrom/10 bg-branco shadow-lg">
                <div className="relative overflow-hidden bg-terracota p-6 text-white">
                  <PawIcon className="pointer-events-none absolute -right-2 -bottom-4 h-24 w-24 text-white/10" />
                  <p className="relative text-[11px] font-extrabold tracking-widest text-laranja-claro uppercase">
                    Material gratuito
                  </p>
                  <h3 className="relative mt-1 text-2xl font-extrabold">{pagina.checklistTitulo}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-white/80">
                    {pagina.checklistDescricao}
                  </p>
                </div>
                <div className="p-6">
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-5 w-44 -rotate-2 rounded-xl border border-marrom/10 bg-white p-3 shadow-md"
                  >
                    <div className="h-2 w-full rounded-full bg-terracota" />
                    <div className="mt-2 h-1.5 w-3/4 rounded-full bg-marrom/20" />
                    <div className="mt-3 grid gap-1.5">
                      {[0, 1, 2, 3].map((linha) => (
                        <div key={linha} className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-[2px] border border-marrom/30" />
                          <span
                            className={`h-1.5 rounded-full bg-marrom/15 ${
                              linha % 2 === 0 ? "w-full" : "w-2/3"
                            }`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <ul className="grid gap-2.5">
                    {pagina.checklistItens.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-preto/70">
                        <Icone nome="check" className="mt-0.5 h-4 w-4 shrink-0 text-terracota" />
                        {item}
                      </li>
                    ))}
                  </ul>

                  <a
                    href={pagina.checklistArquivo}
                    download
                    className={`${botaoPrimario} mt-6 w-full`}
                  >
                    <Icone nome="download" className="h-4.5 w-4.5" />
                    {pagina.checklistBotao}
                  </a>
                  <p className="mt-2 text-center text-xs text-preto/50">{pagina.checklistInfo}</p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Ajuda */}
      <section aria-labelledby="ajuda-titulo" className="relative overflow-hidden bg-terracota">
        <PawIcon className="pointer-events-none absolute -top-12 -right-10 h-64 w-64 text-white/5" />
        <PawIcon className="pointer-events-none absolute -bottom-16 -left-10 h-52 w-52 text-white/5" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-[11px] font-extrabold tracking-widest text-laranja-claro uppercase">
              Apoio da Patinhas Unidas
            </p>
            <h2
              id="ajuda-titulo"
              className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
            >
              {pagina.ajudaTitulo}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
              {pagina.ajudaDescricao}
            </p>
            <ul className="mt-6 grid gap-3">
              {pagina.ajudaTopicos.map((topico) => (
                <li key={topico} className="flex items-start gap-3 text-sm font-semibold text-white/90">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                    <Icone nome="check" className="h-3 w-3" />
                  </span>
                  {topico}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/20 bg-white/10 p-6 shadow-lg backdrop-blur sm:p-8">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-white">
              <Icone nome="whatsapp" className="h-7 w-7" />
            </span>
            <h3 className="mt-4 text-xl font-extrabold text-white">Fale com a equipe de apoio</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              Atendimento por WhatsApp, feito por voluntários da Patinhas Unidas.
            </p>
            <a
              href={ajudaUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-branco px-5 py-3 text-sm font-extrabold text-terracota shadow transition hover:bg-laranja-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Icone nome="whatsapp" className="h-4.5 w-4.5" />
              {pagina.ajudaBotao}
            </a>
            <a
              href={contato.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Icone nome="instagram" className="h-4 w-4" />
              {contato.instagramLabel}
            </a>
            <p className="mt-4 text-xs leading-relaxed text-white/60">{pagina.ajudaNota}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
