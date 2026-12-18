import { useEffect, useState } from "react";
import { Link } from "react-router";
import imagemFallback from "../assets/img-ficticia-2.jfif";
import type { SlideHero } from "../data/content";
import { useSiteContent } from "../lib/useSiteContent";

// Fallback caso `pagina.heroSlides` fique vazio em content.ts.
const fallbackSlides: SlideHero[] = [
  { src: imagemFallback, alt: "Voluntário interage com um cão durante uma atividade ao ar livre" },
];

export default function Hero() {
  const { pagina } = useSiteContent();
  const slides = pagina.heroSlides.length > 0 ? pagina.heroSlides : fallbackSlides;
  const [indice, setIndice] = useState(0);

  const total = slides.length;
  const ativo = total > 0 ? indice % total : 0;

  useEffect(() => {
    if (total < 2) return;
    const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzMovimento) return;
    const id = window.setInterval(() => setIndice((i) => (i + 1) % total), 6000);
    return () => window.clearInterval(id);
  }, [total]);

  return (
    <section
      id="inicio"
      aria-roledescription="carrossel"
      aria-label="Fotos da Patinhas Unidas"
      className="relative h-[700px] w-full scroll-mt-20 overflow-hidden bg-creme"
    >
      {slides.map((slide, i) => {
        const visivel = i === ativo;
        const temApresentacao = Boolean(slide.titulo || slide.descricao || slide.chamada);

        return (
          <div
            key={i}
            aria-hidden={!visivel}
            className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
              visivel ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <img
              src={slide.src}
              alt={temApresentacao ? "" : slide.alt ?? "Foto do carrossel Patinhas Unidas"}
              className={`absolute inset-0 h-full w-full ${temApresentacao ? "object-cover" : "object-contain"}`}
            />

            {temApresentacao && (
              <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col items-start gap-y-3 px-6 pt-8 sm:px-10 sm:pt-10 lg:grid lg:grid-cols-[48%_52%] lg:content-center lg:items-center lg:gap-y-0 lg:px-12 lg:pt-0">
                <div className="contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:items-start lg:gap-y-5">
                  {slide.titulo && (
                    <h1 className="heading-page order-1 max-w-[16ch] text-[clamp(2.25rem,5vw,60px)] text-marrom">
                      {slide.titulo}
                    </h1>
                  )}
                  {slide.descricao && (
                    <p className="body-copy order-3 max-w-lg text-preto sm:text-lg">{slide.descricao}</p>
                  )}
                  {slide.chamada && slide.destinoChamada && (
                    <Link
                      to={slide.destinoChamada}
                      tabIndex={visivel ? 0 : -1}
                      className="order-4 inline-flex min-h-12 w-fit items-center justify-center rounded-full bg-terracota px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom"
                    >
                      {slide.chamada}
                    </Link>
                  )}
                </div>
                {slide.imagemSobreposta && (
                  <img
                    src={slide.imagemSobreposta.src}
                    alt={slide.imagemSobreposta.alt ?? ""}
                    className="pointer-events-none order-2 mx-auto aspect-square w-full max-w-[24rem] object-contain object-center lg:order-none lg:col-start-2 lg:row-start-1 lg:h-full lg:w-full lg:max-w-none lg:aspect-auto lg:object-right-bottom"
                  />
                )}
              </div>
            )}
          </div>
        );
      })}

      {total > 1 && (
        <>
          <button
            type="button"
            aria-label="Foto anterior"
            onClick={() => setIndice((i) => (i - 1 + total) % total)}
            className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-preto/65 px-4 py-3 text-lg font-bold text-creme backdrop-blur transition-colors hover:bg-preto/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Próxima foto"
            onClick={() => setIndice((i) => (i + 1) % total)}
            className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-preto/65 px-4 py-3 text-lg font-bold text-creme backdrop-blur transition-colors hover:bg-preto/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            ›
          </button>
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Ir para a foto ${i + 1}`}
                onClick={() => setIndice(i)}
                aria-current={i === ativo ? "true" : undefined}
                className={`h-3 w-3 rounded-full ring-offset-2 ring-offset-preto/30 transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-white ${
                  i === ativo ? "bg-creme" : "bg-creme/40"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
