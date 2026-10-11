import filhote from "../assets/filhote.jpg";
import { urlFor } from "../lib/sanity";
import { useSiteContent } from "../lib/useSiteContent";

export default function QuemSomos() {
  const { pagina } = useSiteContent();
  const imagem = pagina.quemSomosImagem;

  return (
    <section id="quem-somos" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 grid items-center gap-6 md:grid-cols-2">
          <img
            src={imagem ? urlFor(imagem) : filhote}
            alt={imagem?.alt ?? "Ilustração de um filhote marrom e branco"}
            className="aspect-[4/3] h-auto w-full rounded-3xl border border-marrom/10 bg-creme object-cover shadow-sm"
          />
          <div className="text-center md:text-left">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.2em] text-terracota">
              {pagina.quemSomosEyebrow}
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-preto sm:text-3xl">
              {pagina.quemSomosTitulo}
            </h2>
            <p className="mt-3 text-base text-preto/70">{pagina.quemSomosDescricao}</p>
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
