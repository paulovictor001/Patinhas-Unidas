import { Link } from "react-router";
import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

const iconesPadrao = ["♥", "●", "✚"];

export default function Objetivos() {
  const { objetivos, pagina } = useSiteContent();
  const itens = objetivos.slice(0, 3);

  return (
    <section id="objetivos" className="scroll-mt-20 bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          title={pagina.objetivosTitulo}
          description={pagina.objetivosDescricao}
        />
        <ul className="grid gap-10 md:grid-cols-3">
          {itens.map((objetivo, i) => (
            <li key={objetivo.titulo} className="flex flex-col items-center text-center">
              {objetivo.imagemIcone ? (
                <img
                  src={objetivo.imagemIcone.src}
                  alt={objetivo.imagemIcone.alt ?? `Ícone de ${objetivo.titulo}`}
                  className="h-28 w-28 rounded-full bg-branco object-cover shadow-sm"
                  loading="lazy"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-28 w-28 items-center justify-center rounded-full bg-branco text-3xl font-extrabold text-terracota shadow-sm"
                >
                  {objetivo.icone ?? iconesPadrao[i % iconesPadrao.length]}
                </span>
              )}
              <h3 className="mt-5 text-lg font-extrabold text-preto">{objetivo.titulo}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-preto/70">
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
