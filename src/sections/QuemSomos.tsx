import filhote from "../assets/filhote.jpg";
import { useSiteContent } from "../lib/useSiteContent";

export default function QuemSomos() {
  const { pagina } = useSiteContent();
  const imagem = pagina.quemSomosImagem;

  return (
    <section id="quem-somos" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 grid items-center gap-6 md:grid-cols-2">
          <div className="text-center md:order-1 md:text-left">
            <h2 className="text-2xl font-extrabold tracking-tight text-preto sm:text-3xl">
              {pagina.quemSomosTitulo}
            </h2>
            <div aria-hidden="true" className="mx-auto my-4 h-1 w-16 rounded-full bg-laranja md:mx-0" />
            <p className="mt-3 text-base text-preto/70">{pagina.quemSomosDescricao}</p>
          </div>
          <img
            src={imagem ? imagem.src : filhote}
            alt={imagem?.alt ?? "Ilustração de um filhote marrom e branco"}
            className="aspect-[4/3] h-auto w-full rounded-2xl border border-marrom/10 bg-creme object-cover shadow-sm md:order-2"
          />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {pagina.quemSomosCartoes.map((cartao) => (
            <div
              key={cartao.titulo}
              className="rounded-2xl border border-marrom/10 bg-branco p-6 shadow-sm"
            >
              <span
                aria-hidden="true"
                className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-terracota/10 text-lg font-extrabold text-terracota"
              >
                ♥
              </span>
              <h3 className="mb-2 font-extrabold text-preto">{cartao.titulo}</h3>
              <p className="text-sm text-preto/70">{cartao.descricao}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
