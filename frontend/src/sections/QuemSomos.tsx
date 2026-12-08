import img from "../assets/pet1.jpeg";
import AnimalSymbolsBackground from "../components/AnimalSymbolsBackground";
import { useSiteContent } from "../lib/useSiteContent";

export default function QuemSomos() {
  const { pagina } = useSiteContent();
  const imagem = pagina.quemSomosImagem;

  return (
    <section id="quem-somos" className="relative scroll-mt-20 bg-marrom">
      <AnimalSymbolsBackground tone="inverse" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mb-12 grid items-center gap-8 md:grid-cols-[0.85fr_1.15fr] md:gap-14">
          <div className="text-left md:order-1">
            <h2 className="heading-section text-white">
              {pagina.quemSomosTitulo}
            </h2>
            <p className="body-copy mt-3 text-creme/90">{pagina.quemSomosDescricao}</p>
          </div>
          <img
            src={imagem ? imagem.src : img}
            alt={imagem?.alt ?? "Ilustração de um filhote marrom e branco"}
            className="aspect-[5/4] h-auto w-full bg-branco object-cover shadow-xl md:order-2"
          />
        </div>
        <div className="grid gap-x-8 gap-y-6 border-t border-creme/25 pt-8 md:grid-cols-3">
          {pagina.quemSomosCartoes.map((cartao) => (
            <div
              key={cartao.titulo}
              className="rounded-r-xl border-l-2 border-terracota bg-branco p-5 shadow-sm"
            >
              <span
                aria-hidden="true"
                className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-terracota text-sm font-bold text-white"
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
