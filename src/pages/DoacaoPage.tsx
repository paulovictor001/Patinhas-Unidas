import { useState } from "react";
import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";
import ComoUtilizamos from "../sections/ComoUtilizamos";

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

  return (
    <div className="bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <SectionHeading
          title={paginaDoacao.ajudaTitulo}
          description={paginaDoacao.ajudaDescricao}
        />

        <section id="doacao-dinheiro" aria-label={paginaDoacao.formasDinheiroTitulo} className="scroll-mt-20">
          <SectionHeading
            title={paginaDoacao.formasDinheiroTitulo}
            description={paginaDoacao.formasDinheiroDescricao}
          />

          <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-marrom/10 bg-branco p-8 text-center shadow-sm sm:p-10">
            <h3 className="text-xl font-extrabold text-preto">{paginaDoacao.pixTitulo}</h3>
            {paginaDoacao.pixDescricao && (
              <p className="mt-2 max-w-md text-base text-preto/60">{paginaDoacao.pixDescricao}</p>
            )}
            <div className="mt-6 w-fit rounded-2xl border border-marrom/10 bg-white p-5">
              {paginaDoacao.pixQrCode ? (
                <img
                  src={paginaDoacao.pixQrCode.src}
                  alt={paginaDoacao.pixQrCode.alt ?? `QR Code do Pix ${contato.pixChave}`}
                  className="h-[320px] w-[320px] max-w-full object-contain"
                />
              ) : (
                <p className="max-w-[320px] text-center text-sm text-preto/60">
                  QR Code em breve — adicione a imagem em src/data/content.ts
                  (paginaDoacao.pixQrCode).
                </p>
              )}
            </div>
            <p className="mt-4 w-full break-all rounded-lg bg-laranja/10 p-3 font-mono text-base font-bold text-preto">
              {contato.pixChave}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => void copiarPix()}
                  className="rounded-full bg-terracota px-5 py-2.5 text-sm font-bold text-white hover:bg-terracota-dark"
                >
                  {copiado ? "Copiado!" : "Copiar chave"}
                </button>
                <a
                  href={contato.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border-2 border-marrom px-5 py-2 text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
                >
                  Doar pelo WhatsApp
                </a>
              </div>
          </div>

          <ol className="mx-auto mt-10 grid max-w-6xl gap-10 md:grid-cols-3">
            {passosDoacao.map((passo, i) => (
              <li key={passo} className="flex flex-col items-center text-center">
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
