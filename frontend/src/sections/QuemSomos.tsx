import filhote from "../assets/filhote.jpg";
import { useSiteContent } from "../lib/useSiteContent";

export default function QuemSomos() {
  const { pagina } = useSiteContent();
  const imagem = pagina.quemSomosImagem;

  return (
    <section id="quem-somos" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 grid items-center gap-6 md:grid-cols-2">
          <div className="text-center md:order-1 md:text-left">
            <h2 className="heading-section">
              {pagina.quemSomosTitulo}
            </h2>
            <p className="body-copy mt-3">{pagina.quemSomosDescricao}</p>
          </div>
          <img
            src={imagem ? imagem.src : filhote}
            alt={imagem?.alt ?? "Ilustração de um filhote marrom e branco"}
            className="aspect-[4/3] h-auto w-full rounded-2xl border border-marrom/10 bg-creme object-cover shadow-sm md:order-2"
          />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {pagina.quemSomosCartoes.map((cartao) => (
            <div
              key={cartao.titulo}
              className="rounded-2xl border border-marrom/10 bg-branco p-6 shadow-sm"
            >
              <span
                aria-hidden="true"
                className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-terracota/10 text-lg font-extrabold text-terracota"
              >
                ♥
              </span>
              <h3 className="heading-card mb-2">{cartao.titulo}</h3>
              <p className="body-card">{cartao.descricao}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
