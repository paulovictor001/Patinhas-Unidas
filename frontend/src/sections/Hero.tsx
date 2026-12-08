import { useEffect, useState } from "react";
import filhote from "../assets/filhote.jpg";
import type { Imagem } from "../data/content";
import { useSiteContent } from "../lib/useSiteContent";

// Fallback caso `pagina.heroSlides` fique vazio em content.ts.
const fallbackSlides: Imagem[] = [
  { src: filhote, alt: "Filhote resgatado pela Patinhas Unidas" },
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
      className="relative h-[850px] w-full scroll-mt-20 overflow-hidden bg-creme"
    >
      {slides.map((slide, i) => {
        const visivel = i === ativo;
        return (
          <img
            key={i}
            src={slide.src}
            alt={slide.alt ?? "Foto do carrossel Patinhas Unidas"}
            aria-hidden={!visivel}
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${
              visivel ? "opacity-100" : "opacity-0"
            }`}
          />
        );
      })}

      {total > 1 && (
        <>
          <button
            type="button"
            aria-label="Foto anterior"
            onClick={() => setIndice((i) => (i - 1 + total) % total)}
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-preto/65 px-4 py-3 text-lg font-bold text-creme backdrop-blur transition-colors hover:bg-preto/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Próxima foto"
            onClick={() => setIndice((i) => (i + 1) % total)}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-preto/65 px-4 py-3 text-lg font-bold text-creme backdrop-blur transition-colors hover:bg-preto/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            ›
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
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
