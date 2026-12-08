import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

export default function Trabalhos() {
  const { trabalhos, pagina } = useSiteContent();

  return (
    <section id="trabalhos" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          title={pagina.trabalhosTitulo}
          description={pagina.trabalhosDescricao}
        />
        <div className="grid gap-6 md:grid-cols-6 md:gap-8">
          {trabalhos.map((trabalho, index) => (
            <article
              key={trabalho.titulo}
              className={`group overflow-hidden rounded-2xl border border-marrom/10 bg-creme shadow-sm ${index === 0 ? "md:col-span-4" : "md:col-span-2"} ${index === 1 ? "md:mt-14" : ""}`}
            >
              {trabalho.imagem ? (
                <img
                  src={trabalho.imagem.src}
                  alt={trabalho.imagem.alt ?? `Imagem de ${trabalho.titulo}`}
                  className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] ${index === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}`}
                  loading="lazy"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex aspect-[4/3] w-full items-center justify-center bg-laranja-claro"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-terracota text-2xl font-extrabold text-white shadow">
                    {trabalho.titulo.slice(0, 1).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="p-5 sm:p-6">
                <h3 className="heading-card mb-2">{trabalho.titulo}</h3>
                <p className="body-card">{trabalho.descricao}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
