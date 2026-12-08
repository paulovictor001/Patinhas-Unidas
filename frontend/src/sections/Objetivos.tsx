import { Link } from "react-router";
import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

export default function Objetivos() {
  const { objetivos, pagina } = useSiteContent();
  const itens = objetivos.slice(0, 3);

  return (
    <section id="objetivos" className="scroll-mt-20 bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          title={pagina.objetivosTitulo}
          description={pagina.objetivosDescricao}
        />
        <ul className="grid gap-8 md:grid-cols-3">
          {itens.map((objetivo) => (
            <li key={objetivo.titulo} className="flex flex-col items-start rounded-xl border border-marrom/10 bg-branco p-6 text-left shadow-sm">
              <img
                src={objetivo.imagemIcone.src}
                alt={objetivo.imagemIcone.alt ?? `Ícone de ${objetivo.titulo}`}
                className="mb-5 h-20 w-20 object-contain"
                loading="lazy"
              />
              <h3 className="heading-card">{objetivo.titulo}</h3>
              <p className="body-card mt-2 max-w-xs">
                {objetivo.descricao}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-8 text-center">
          <Link
            to="/voluntariado"
            className="inline-block rounded-full bg-terracota px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-terracota-dark"
          >
            Seja voluntário
          </Link>
        </div>
      </div>
    </section>
  );
}
