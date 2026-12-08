import { Link } from "react-router";
import AnimalCard from "../components/AnimalCard";
import AnimalSymbolsBackground from "../components/AnimalSymbolsBackground";
import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

export default function AdocaoPreview() {
  const { animais, paginaAdocao } = useSiteContent();
  const destaque = animais.slice(0, 3);

  return (
    <section aria-label="Adoção em destaque" className="relative bg-white">
      <AnimalSymbolsBackground />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          title={paginaAdocao.listaTitulo}
          description={paginaAdocao.listaDescricao}
        />
        {destaque.length > 0 && (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {destaque.map((animal) => (
              <AnimalCard key={animal.id} animal={animal} />
            ))}
          </div>
        )}
        <div className="mt-8 text-center">
          <Link
            to="/animais"
            className="inline-block rounded-full bg-terracota px-6 py-3 text-sm font-bold text-white shadow hover:bg-terracota-dark"
          >
            Ver todos os animais para adoção
          </Link>
        </div>
      </div>
    </section>
  );
}
