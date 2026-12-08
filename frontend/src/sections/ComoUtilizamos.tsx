import img from "../assets/pet1.jpeg";
import { useSiteContent } from "../lib/useSiteContent";

const iconesPadrao = ["♥", "●", "✚"];

export default function ComoUtilizamos() {
  const { comoUtilizamos, pagina } = useSiteContent();
  const imagem = pagina.transparenciaImagem;

  const palavras = pagina.transparenciaTitulo.trim().split(/\s+/);
  const ultimaPalavra = palavras.length > 1 ? palavras.pop() : undefined;
  const inicioTitulo = palavras.join(" ");

  return (
    <section id="transparencia" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="heading-section">
            {ultimaPalavra ? (
              <>
                {inicioTitulo}{" "}
                <span className="text-terracota">{ultimaPalavra}</span>
              </>
            ) : (
              pagina.transparenciaTitulo
            )}
          </h2>
          <div aria-hidden="true" className="mx-auto my-4 h-1 w-16 rounded-full bg-terracota" />
          <p className="body-copy mt-3">{pagina.transparenciaDescricao}</p>
        </div>

        <div className="grid items-center gap-10 md:grid-cols-2">
          <img
            src={imagem ? imagem.src : img}
            alt={imagem?.alt ?? "Animais cuidados pela Patinhas Unidas"}
            className="aspect-[4/3] h-auto w-full bg-creme object-cover shadow-sm"
            loading="lazy"
          />

          <div className="border-l-2 border-marrom pl-5 sm:pl-8">
            <ul className="space-y-6">
              {comoUtilizamos.map((item, i) => (
                <li key={item.titulo} className="flex gap-4">
                  {item.imagemIcone ? (
                    <img
                      src={item.imagemIcone.src}
                      alt={item.imagemIcone.alt ?? `Ícone de ${item.titulo}`}
                      className="h-14 w-14 shrink-0 rounded-full border border-marrom/15 bg-creme object-cover shadow-sm"
                      loading="lazy"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-marrom/15 bg-creme text-xl font-extrabold text-terracota shadow-sm"
                    >
                      {item.icone ?? iconesPadrao[i % iconesPadrao.length]}
                    </span>
                  )}
                  <div>
                    <h3 className="heading-card">{item.titulo}</h3>
                    <p className="body-card mt-1">{item.descricao}</p>
                  </div>
                </li>
              ))}
            </ul>

          </div>
        </div>
      </div>
    </section>
  );
}
