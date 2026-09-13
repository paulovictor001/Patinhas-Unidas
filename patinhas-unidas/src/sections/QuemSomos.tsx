import SectionHeading from "../components/SectionHeading";
import filhote from "../assets/filhote.jpg";
import { useSiteContent } from "../lib/useSiteContent";

export default function QuemSomos() {
  const { pagina, contato } = useSiteContent();

  return (
    <section id="quem-somos" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow={pagina.quemSomosEyebrow}
          title={pagina.quemSomosTitulo}
          description={pagina.quemSomosDescricao}
        />
        <div className="mb-8 grid items-center gap-6 md:grid-cols-2">
          <img
            src={filhote}
            alt="Ilustração de um filhote marrom e branco"
            className="mx-auto h-64 w-64 rounded-3xl border border-marrom/10 bg-creme object-cover shadow-sm"
          />
          <div className="space-y-3 text-center md:text-left">
            <p className="text-base text-preto/70">{pagina.quemSomosChamada}</p>
            <a
              href={contato.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block rounded-full bg-terracota px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-terracota-dark"
            >
              Seguir {contato.instagramLabel}
            </a>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {pagina.quemSomosCartoes.map((cartao) => (
            <div
              key={cartao.titulo}
              className="rounded-2xl border border-marrom/10 bg-creme p-6"
            >
              <h3 className="mb-2 font-extrabold text-preto">{cartao.titulo}</h3>
              <p className="text-sm text-preto/70">{cartao.descricao}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
