import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

export default function Trabalhos() {
  const { trabalhos, pagina } = useSiteContent();

  return (
    <section id="trabalhos" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          title={pagina.trabalhosTitulo}
          description={pagina.trabalhosDescricao}
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {trabalhos.map((trabalho) => (
            <article
              key={trabalho.titulo}
              className="overflow-hidden rounded-2xl border border-marrom/10 bg-branco shadow-sm transition hover:shadow-md"
            >
              {trabalho.imagem ? (
                <img
                  src={trabalho.imagem.src}
                  alt={trabalho.imagem.alt ?? `Imagem de ${trabalho.titulo}`}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-laranja-claro via-creme to-laranja/30"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-terracota text-2xl font-extrabold text-white shadow">
                    {trabalho.titulo.slice(0, 1).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="p-6">
                <h3 className="mb-2 font-extrabold text-marrom">{trabalho.titulo}</h3>
                <p className="text-sm text-preto/70">{trabalho.descricao}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
