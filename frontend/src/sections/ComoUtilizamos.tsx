import { useState } from "react";
import filhote from "../assets/filhote.jpg";
import { useSiteContent } from "../lib/useSiteContent";

const iconesPadrao = ["♥", "●", "✚"];

export default function ComoUtilizamos() {
  const { comoUtilizamos, pagina } = useSiteContent();
  const [expandido, setExpandido] = useState(false);
  const imagem = pagina.transparenciaImagem;

  const palavras = pagina.transparenciaTitulo.trim().split(/\s+/);
  const ultimaPalavra = palavras.length > 1 ? palavras.pop() : undefined;
  const inicioTitulo = palavras.join(" ");

  const visiveis = expandido ? comoUtilizamos : comoUtilizamos.slice(0, 3);
  const temMais = comoUtilizamos.length > 3;

  return (
    <section id="transparencia" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold uppercase tracking-tight text-preto sm:text-3xl">
            {ultimaPalavra ? (
              <>
                {inicioTitulo}{" "}
                <span className="text-terracota">{ultimaPalavra}</span>
              </>
            ) : (
              pagina.transparenciaTitulo
            )}
          </h2>
          <div aria-hidden="true" className="mx-auto my-4 h-1 w-16 rounded-full bg-laranja" />
          <p className="mt-3 text-base text-preto/70">{pagina.transparenciaDescricao}</p>
        </div>

        <div className="grid items-center gap-10 md:grid-cols-2">
          <img
            src={imagem ? imagem.src : filhote}
            alt={imagem?.alt ?? "Animais cuidados pela Patinhas Unidas"}
            className="aspect-[4/3] h-auto w-full rounded-2xl border border-marrom/10 bg-creme object-cover shadow-sm"
            loading="lazy"
          />

          <div>
            <ul className="space-y-6">
              {visiveis.map((item, i) => (
                <li key={item.titulo} className="flex gap-4">
                  {item.imagemIcone ? (
                    <img
                      src={item.imagemIcone.src}
                      alt={item.imagemIcone.alt ?? `Ícone de ${item.titulo}`}
                      className="h-14 w-14 shrink-0 rounded-full border border-terracota/30 bg-branco object-cover shadow-sm"
                      loading="lazy"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-terracota/30 bg-branco text-xl font-extrabold text-terracota shadow-sm"
                    >
                      {item.icone ?? iconesPadrao[i % iconesPadrao.length]}
                    </span>
                  )}
                  <div>
                    <h3 className="font-extrabold text-preto">{item.titulo}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-preto/70">{item.descricao}</p>
                  </div>
                </li>
              ))}
            </ul>

            {temMais && (
              <button
                type="button"
                onClick={() => setExpandido((v) => !v)}
                aria-expanded={expandido}
                className="mt-6 inline-block rounded-full border border-terracota/30 px-5 py-2.5 text-sm font-bold text-terracota shadow-sm transition hover:bg-terracota hover:text-white"
              >
                {expandido ? "Ver menos" : `Ver mais (${comoUtilizamos.length - 3})`}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
