import { useEffect, useState } from "react";
import filhote from "../assets/filhote.jpg";
import fundo from "../assets/fundo.jfif";
import heroImg from "../assets/hero.png";
import { urlFor } from "../lib/sanity";
import { useSiteContent } from "../lib/useSiteContent";

const fallbackSlides: { src: string; alt: string }[] = [
  { src: fundo, alt: "Foto da Patinhas Unidas" },
  { src: heroImg, alt: "Foto da Patinhas Unidas" },
  { src: filhote, alt: "Filhote marrom e branco" },
];

export default function Hero() {
  const { pagina } = useSiteContent();
  const cmsSlides = (pagina.heroSlides ?? []).filter((s) => s.imagem);
  const [indice, setIndice] = useState(0);

  const total = cmsSlides.length > 0 ? cmsSlides.length : fallbackSlides.length;
  const ativo = total > 0 ? indice % total : 0;

  useEffect(() => {
    if (total < 2) return;
    const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzMovimento) return;
    const id = window.setInterval(() => setIndice((i) => (i + 1) % total), 6000);
    return () => window.clearInterval(id);
  }, [total]);

  function slideSrc(i: number): { src: string; alt: string } {
    if (cmsSlides.length > 0) {
      const slide = cmsSlides[i % cmsSlides.length];
      return {
        src: slide.imagem ? urlFor(slide.imagem) : "",
        alt: slide.titulo ?? slide.imagem?.alt ?? "Foto do carrossel Patinhas Unidas",
      };
    }
    return fallbackSlides[i % fallbackSlides.length];
  }

  return (
    <section
      id="inicio"
      aria-roledescription="carrossel"
      aria-label="Fotos da Patinhas Unidas"
      className="relative h-[60vh] max-h-[640px] min-h-[420px] w-full scroll-mt-20 overflow-hidden bg-creme"
    >
      {Array.from({ length: total }, (_, i) => {
        const { src, alt } = slideSrc(i);
        const visivel = i === ativo;
        return (
          <img
            key={i}
            src={src}
            alt={alt}
            aria-hidden={!visivel}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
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
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-preto/40 px-3 py-2 text-lg font-bold text-creme backdrop-blur hover:bg-preto/60"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Próxima foto"
            onClick={() => setIndice((i) => (i + 1) % total)}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-preto/40 px-3 py-2 text-lg font-bold text-creme backdrop-blur hover:bg-preto/60"
          >
            ›
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {Array.from({ length: total }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Ir para a foto ${i + 1}`}
                onClick={() => setIndice(i)}
                className={`h-2.5 w-2.5 rounded-full ${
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
