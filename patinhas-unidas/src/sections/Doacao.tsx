import { useState } from "react";
import SectionHeading from "../components/SectionHeading";
import { contato, passosDoacao } from "../data/content";

export default function Doacao() {
  const [copiado, setCopiado] = useState(false);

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
    <section id="doacao" className="scroll-mt-20 bg-marrom text-creme">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="[&_h2]:text-creme [&_p]:text-creme/80">
          <SectionHeading
            eyebrow="Doação"
            title="Sua ajuda mantém os cuidados"
            description="A captação de recursos é hoje um dos principais objetivos: ração, remédios, castração e cuidados de saúde dependem de doações."
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <ol className="grid gap-3">
            {passosDoacao.map((passo, i) => (
              <li
                key={passo}
                className="flex gap-3 rounded-2xl bg-creme/10 p-4 backdrop-blur"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-laranja text-sm font-extrabold text-preto">
                  {i + 1}
                </span>
                <p className="text-sm text-creme/90">{passo}</p>
              </li>
            ))}
          </ol>

          <div className="rounded-2xl bg-creme p-6 text-preto">
            <p className="text-xs font-extrabold uppercase tracking-widest text-terracota">
              Chave Pix (fictícia)
            </p>
            <p className="mt-2 break-all rounded-lg bg-preto/5 p-3 font-mono text-sm font-bold">
              {contato.pixChave}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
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
            <p className="mt-3 text-xs text-preto/50">
              Substitua pela chave real antes de publicar.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
