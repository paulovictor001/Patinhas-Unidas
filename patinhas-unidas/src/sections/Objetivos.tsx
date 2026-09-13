import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

export default function Objetivos() {
  const { objetivos, pagina } = useSiteContent();

  return (
    <section id="objetivos" className="scroll-mt-20 bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow={pagina.objetivosEyebrow}
          title={pagina.objetivosTitulo}
          description={pagina.objetivosDescricao}
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {objetivos.map((objetivo) => (
            <li
              key={objetivo}
              className="rounded-2xl border border-marrom/10 bg-branco p-5 text-center shadow-sm"
            >
              <span
                aria-hidden="true"
                className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-terracota/10 text-lg font-extrabold text-terracota"
              >
                ✓
              </span>
              <p className="text-sm font-bold text-preto">{objetivo}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
