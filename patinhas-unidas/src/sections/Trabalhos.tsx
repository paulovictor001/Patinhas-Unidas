import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

export default function Trabalhos() {
  const { trabalhos, pagina } = useSiteContent();

  return (
    <section id="trabalhos" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow={pagina.trabalhosEyebrow}
          title={pagina.trabalhosTitulo}
          description={pagina.trabalhosDescricao}
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {trabalhos.map((trabalho) => (
            <article
              key={trabalho.titulo}
              className="rounded-2xl border border-marrom/10 bg-creme p-6"
            >
              <h3 className="mb-2 font-extrabold text-marrom">{trabalho.titulo}</h3>
              <p className="text-sm text-preto/70">{trabalho.descricao}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
