import { Link } from "react-router";
import type { Animal } from "../data/content";
import { urlFor } from "../lib/sanity";
import { useSiteContent, whatsappAdocaoUrl } from "../lib/useSiteContent";

function iniciais(nome: string): string {
  return nome.slice(0, 1).toUpperCase();
}

export default function AnimalDetalhe({ animal }: { animal: Animal }) {
  const { contato, pagina } = useSiteContent();

  return (
    <section aria-label={`Detalhes de ${animal.nome}`} className="bg-creme">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Link
          to="/#adocao"
          className="inline-block rounded-full border-2 border-marrom px-4 py-1.5 text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
        >
          ← Voltar para os animais
        </Link>

        <article className="mt-4 overflow-hidden rounded-3xl border border-marrom/10 bg-branco shadow-sm">
          {animal.foto ? (
            <img
              src={urlFor(animal.foto)}
              alt={animal.foto.alt ?? `Foto de ${animal.nome}`}
              className="h-72 w-full object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-56 items-center justify-center bg-gradient-to-br from-laranja-claro via-creme to-laranja/30"
            >
              <span className="flex h-24 w-24 items-center justify-center rounded-full bg-terracota text-4xl font-extrabold text-white shadow">
                {iniciais(animal.nome)}
              </span>
            </div>
          )}

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-preto">
                  {animal.nome}
                </h1>
                <p className="mt-1 text-sm capitalize text-preto/60">
                  {animal.tipo} • {animal.idade} • {animal.sexo}
                </p>
              </div>
              <span className="rounded-full bg-laranja/15 px-3 py-1 text-xs font-bold capitalize text-marrom">
                {animal.tipo}
              </span>
            </div>

            <p className="rounded-2xl bg-creme p-4 text-sm text-preto/70">
              {animal.descricaoCurta}
            </p>

            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-marrom/10 p-3">
                <dt className="text-xs font-bold uppercase tracking-wide text-preto/50">
                  Personalidade
                </dt>
                <dd className="mt-1 text-sm font-semibold text-preto">
                  {animal.personalidade}
                </dd>
              </div>
              <div className="rounded-xl border border-marrom/10 p-3">
                <dt className="text-xs font-bold uppercase tracking-wide text-preto/50">
                  Condição física
                </dt>
                <dd className="mt-1 text-sm font-semibold text-preto">
                  {animal.condicaoFisica}
                </dd>
              </div>
              <div className="rounded-xl border border-marrom/10 p-3">
                <dt className="text-xs font-bold uppercase tracking-wide text-preto/50">
                  Saúde
                </dt>
                <dd className="mt-1 text-sm font-semibold text-preto">
                  {animal.saude}
                </dd>
              </div>
              <div className="rounded-xl border border-marrom/10 p-3">
                <dt className="text-xs font-bold uppercase tracking-wide text-preto/50">
                  Tipo de animal
                </dt>
                <dd className="mt-1 text-sm font-semibold capitalize text-preto">
                  {animal.tipo}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  animal.castrado
                    ? "bg-green-100 text-green-800"
                    : "bg-preto/5 text-preto/60"
                }`}
              >
                {animal.castrado ? "Castrado(a)" : "Não castrado"}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  animal.vermifugado
                    ? "bg-green-100 text-green-800"
                    : "bg-preto/5 text-preto/60"
                }`}
              >
                {animal.vermifugado ? "Vermifugado(a)" : "Não vermifugado"}
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappAdocaoUrl(contato.whatsappNumero, animal.nome)}
                target="_blank"
                rel="noreferrer"
                className="flex-1 rounded-full bg-terracota px-5 py-2.5 text-center text-sm font-bold text-white shadow hover:bg-terracota-dark"
              >
                Confirmar interesse pelo WhatsApp
              </a>
              <a
                href={contato.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 rounded-full border-2 border-marrom px-5 py-2 text-center text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
              >
                Chamar no Instagram
              </a>
            </div>

            <p className="text-xs text-preto/50">{pagina.adocaoNota}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
