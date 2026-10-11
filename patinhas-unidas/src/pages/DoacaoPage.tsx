import { useState } from "react";
import QRCode from "react-qr-code";
import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";
import ComoUtilizamos from "../sections/ComoUtilizamos";

export default function DoacaoPage() {
  const [copiado, setCopiado] = useState(false);
  const { contato, passosDoacao, paginaDoacao } = useSiteContent();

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
          eyebrow={paginaDoacao.ajudaEyebrow}
          title={paginaDoacao.ajudaTitulo}
          description={paginaDoacao.ajudaDescricao}
        />

        <section aria-label={paginaDoacao.formasTitulo} className="mx-auto max-w-4xl">
          <h2 className="text-center text-xl font-extrabold text-preto">{paginaDoacao.formasTitulo}</h2>
          <p className="mt-1 text-center text-sm text-preto/70">{paginaDoacao.formasDescricao}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-marrom/10 bg-branco p-6 shadow-sm">
              <h3 className="font-extrabold text-preto">{paginaDoacao.formasDinheiroTitulo}</h3>
              <p className="mt-1 text-sm text-preto/70">{paginaDoacao.formasDinheiroDescricao}</p>
            </div>
            <div className="rounded-2xl border border-marrom/10 bg-branco p-6 shadow-sm">
              <h3 className="font-extrabold text-preto">{paginaDoacao.formasRecursosTitulo}</h3>
              <p className="mt-1 text-sm text-preto/70">{paginaDoacao.formasRecursosDescricao}</p>
            </div>
          </div>
        </section>

        <section aria-label="Como doar" className="mx-auto mt-8 grid max-w-4xl gap-6 md:grid-cols-2">
          <ol className="grid gap-3">
            {passosDoacao.map((passo, i) => (
              <li key={passo} className="flex gap-3 rounded-2xl border border-marrom/10 bg-branco p-4 shadow-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-laranja text-sm font-extrabold text-preto">
                  {i + 1}
                </span>
                <p className="text-sm text-preto/80">{passo}</p>
              </li>
            ))}
          </ol>

          <div className="rounded-2xl border border-marrom/10 bg-branco p-6 text-center shadow-sm">
            <h2 className="text-lg font-extrabold text-preto">{paginaDoacao.pixTitulo}</h2>
            {paginaDoacao.pixDescricao && (
              <p className="mt-1 text-sm text-preto/60">{paginaDoacao.pixDescricao}</p>
            )}
            <div className="mx-auto mt-4 w-fit rounded-2xl border border-marrom/10 bg-white p-4">
              <QRCode value={contato.pixChave} size={180} aria-label={`QR Code do Pix ${contato.pixChave}`} />
            </div>
            <p className="mt-4 break-all rounded-lg bg-preto/5 p-3 font-mono text-sm font-bold">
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
        </section>
      </div>

      <ComoUtilizamos />
    </div>
  );
}
