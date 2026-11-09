import { useState, type ReactNode } from "react";
import PageHero from "../components/PageHero";
import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";
import ComoUtilizamos from "../sections/ComoUtilizamos";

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

const iconesAjuda: Record<string, ReactNode> = {
  alimentacao: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      <path d="M4 11h16a8 8 0 0 1-16 0Z" />
      <path d="M2.5 20h19" />
      <path d="M8 7c0-1.4 1-1.9 1-3M12 7c0-1.4 1-1.9 1-3M16 7c0-1.4 1-1.9 1-3" />
    </svg>
  ),
  saude: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  ),
  castracao: <PawIcon className="h-6 w-6" />,
  lar: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </svg>
  ),
};

export default function DoacaoPage() {
  const [copiado, setCopiado] = useState(false);
  const { contato, passosDoacao, paginaDoacao, comoUtilizamos } = useSiteContent();

  async function copiarPix(): Promise<void> {
    try {
      await navigator.clipboard.writeText(contato.pixChave);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  const urlComprovante = `https://wa.me/${contato.whatsappNumero}?text=${encodeURIComponent(
    "Olá! Fiz uma doação via Pix para a Patinhas Unidas e vou enviar o comprovante."
  )}`;
  const urlCompartilhar = `https://wa.me/?text=${encodeURIComponent(
    `Ajude a Patinhas Unidas com uma doação via Pix! Chave: ${contato.pixChave}`
  )}`;

  return (
    <div className="bg-creme">
      <PageHero
        id="doacao-titulo"
        selo={paginaDoacao.heroSelo}
        titulo={paginaDoacao.heroTitulo}
        destaque={paginaDoacao.heroDestaque}
        descricao={paginaDoacao.heroDescricao}
        topicos={paginaDoacao.heroTopicos}
        imagem={paginaDoacao.heroImagem}
        imagemAlt="Filhote resgatado pela Patinhas Unidas"
        cartaoRotulo={paginaDoacao.heroCartaoRotulo}
        cartaoTexto={paginaDoacao.heroCartaoTexto}
        acoes={[
          {
            href: "#doacao-dinheiro",
            label: "Quero doar",
            icone: "pata",
          },
          {
            href: contato.whatsappUrl,
            label: "Falar no WhatsApp",
            icone: "whatsapp",
            externo: true,
          },
        ]}
      />

      <section aria-label={paginaDoacao.ajudaTitulo} className="bg-branco">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading
            title={paginaDoacao.ajudaTitulo}
            description={paginaDoacao.ajudaDescricao}
          />

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {paginaDoacao.ajudaCartoes.map((cartao) => (
              <li
                key={cartao.titulo}
                className="rounded-3xl border border-marrom/10 bg-creme p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-laranja-claro text-terracota">
                  {iconesAjuda[cartao.icone] ?? <PawIcon className="h-6 w-6" />}
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-preto">{cartao.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-preto/70">
                  {cartao.descricao}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-laranja/40 bg-laranja-claro px-6 py-5 text-center sm:flex-row sm:text-left">
            <p className="max-w-xl text-sm leading-relaxed text-marrom-dark/80">
              {paginaDoacao.ajudaDestaque}
            </p>
            <a
              href="#doacao-dinheiro"
              className="shrink-0 rounded-full bg-terracota px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
            >
              {paginaDoacao.ajudaBotao}
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <section
          id="doacao-dinheiro"
          aria-labelledby="doacao-dinheiro-titulo"
          className="scroll-mt-24"
        >
          <SectionHeading
            title={paginaDoacao.formasDinheiroTitulo}
            description={paginaDoacao.formasDinheiroDescricao}
          />

          <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-marrom/10 bg-branco shadow-lg">
            <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
              <div className="p-6 sm:p-8 lg:p-10">
                <span className="inline-flex items-center gap-2 rounded-full border border-terracota/20 bg-creme px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-terracota uppercase shadow-sm">
                  <PawIcon className="h-4 w-4" />
                  Doação via Pix
                </span>

                <h3
                  id="doacao-dinheiro-titulo"
                  className="mt-4 text-2xl font-extrabold tracking-tight text-preto"
                >
                  {paginaDoacao.pixTitulo}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-preto/70">
                  {paginaDoacao.pixDescricao}
                </p>

                <div className="mt-6 rounded-2xl border border-marrom/10 bg-creme p-5">
                  <span className="block text-[13px] font-semibold text-preto/60">
                    Chave Pix
                  </span>
                  <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <code className="min-w-0 flex-1 break-all rounded-xl border border-marrom/10 bg-branco px-4 py-3 font-mono text-sm font-bold text-preto">
                      {contato.pixChave}
                    </code>
                    <button
                      type="button"
                      onClick={() => void copiarPix()}
                      className="shrink-0 rounded-full bg-terracota px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
                    >
                      {copiado ? "Copiado!" : "Copiar chave"}
                    </button>
                  </div>

                  <dl className="mt-5 grid gap-4 border-t border-marrom/10 pt-4 sm:grid-cols-2">
                    <div>
                      <dt className="text-[13px] font-semibold text-preto/60">Titular</dt>
                      <dd className="mt-1 text-sm font-bold text-preto">
                        {contato.pixTitular}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[13px] font-semibold text-preto/60">CNPJ</dt>
                      <dd className="mt-1 text-sm font-bold text-preto">{contato.pixCnpj}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <a
                    href={urlComprovante}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-terracota px-5 py-3 text-center text-sm font-bold text-white shadow-sm transition hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
                  >
                    Enviar comprovante no WhatsApp
                  </a>
                  <a
                    href={urlCompartilhar}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border-2 border-marrom px-5 py-3 text-center text-sm font-bold text-marrom transition hover:bg-marrom hover:text-creme focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom"
                  >
                    Compartilhar a doação
                  </a>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-preto/50">
                  O site não processa pagamentos: a doação vai direto para a chave Pix da ONG.
                </p>
              </div>

              <aside className="flex flex-col items-center justify-center gap-3 border-t border-marrom/10 bg-creme p-6 text-center sm:p-8 lg:border-t-0 lg:border-l">
                <span className="text-[13px] font-semibold text-preto/60">QR Code do Pix</span>
                <div className="rounded-2xl border border-marrom/10 bg-branco p-4 shadow-sm">
                  {paginaDoacao.pixQrCode ? (
                    <img
                      src={paginaDoacao.pixQrCode.src}
                      alt={paginaDoacao.pixQrCode.alt ?? `QR Code do Pix ${contato.pixChave}`}
                      className="h-56 w-56 max-w-full object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-56 w-56 max-w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-marrom/15 bg-creme/60 p-6">
                      <PawIcon className="h-10 w-10 text-terracota/40" />
                      <p className="text-sm font-bold text-preto/70">QR Code em breve</p>
                      <p className="text-xs leading-relaxed text-preto/50">
                        Use a chave Pix ao lado para doar agora.
                      </p>
                    </div>
                  )}
                </div>
                <p className="text-sm text-preto/60">Escaneie com o app do seu banco</p>
              </aside>
            </div>
          </div>

          <ol className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-3">
            {passosDoacao.map((passo, i) => (
              <li
                key={passo}
                className="flex flex-col items-center rounded-2xl border border-marrom/10 bg-branco px-6 py-7 text-center shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-terracota text-lg font-extrabold text-white shadow-sm"
                >
                  {i + 1}
                </span>
                <p className="mt-4 max-w-xs text-sm leading-relaxed text-preto/70">{passo}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section id="doacao-recursos" aria-label={paginaDoacao.formasRecursosTitulo} className="scroll-mt-20 bg-branco">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading
            title={paginaDoacao.formasRecursosTitulo}
            description={paginaDoacao.formasRecursosDescricao}
          />
          <ul className="grid gap-10 md:grid-cols-3">
            {comoUtilizamos.map((item, i) => (
              <li key={item.titulo} className="flex flex-col items-center text-center">
                {item.imagemIcone ? (
                  <img
                    src={item.imagemIcone.src}
                    alt={item.imagemIcone.alt ?? `Ícone de ${item.titulo}`}
                    className="h-28 w-28 rounded-full bg-creme object-cover shadow-sm"
                    loading="lazy"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-28 w-28 items-center justify-center rounded-full bg-creme text-3xl font-extrabold text-terracota shadow-sm"
                  >
                    {item.icone ?? ["♥", "●", "✚"][i % 3]}
                  </span>
                )}
                <h3 className="mt-5 text-lg font-extrabold text-preto">{item.titulo}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-preto/70">
                  {item.descricao}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <a
              href={contato.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block rounded-full bg-terracota px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-terracota-dark"
            >
              Combinar entrega no WhatsApp
            </a>
          </div>
        </div>
      </section>

      <ComoUtilizamos />
    </div>
  );
}
