import { useState } from "react";
import { Link } from "react-router";
import { idadeTexto, type Animal } from "../data/content";
import { urlFor } from "../lib/sanity";
import { useSiteContent } from "../lib/useSiteContent";

function iniciais(nome: string): string {
  return nome.slice(0, 1).toUpperCase();
}

export default function AnimalDetalhe({ animal }: { animal: Animal }) {
  const { contato, pagina } = useSiteContent();
  const [compartilhado, setCompartilhado] = useState(false);

  async function compartilhar(): Promise<void> {
    const url = window.location.href;
    const dados = { title: `Adote ${animal.nome}`, text: `Conheça ${animal.nome} (código ${animal.codigo}) na Patinhas Unidas!`, url };
    try {
      if (typeof navigator.share === "function") {
        await navigator.share(dados);
        return;
      }
      await navigator.clipboard.writeText(url);
      setCompartilhado(true);
      window.setTimeout(() => setCompartilhado(false), 2000);
    } catch {
      setCompartilhado(false);
    }
  }

  const foto = animal.foto ? (
    <img
      src={urlFor(animal.foto)}
      alt={animal.foto.alt ?? `Foto de ${animal.nome}`}
      className="h-72 w-full object-cover md:h-full md:min-h-[28rem]"
    />
  ) : (
    <div
      aria-hidden="true"
      className="flex h-72 items-center justify-center bg-gradient-to-br from-laranja-claro via-creme to-laranja/30 md:h-full md:min-h-[28rem]"
    >
      <span className="flex h-24 w-24 items-center justify-center rounded-full bg-terracota text-4xl font-extrabold text-white shadow">
        {iniciais(animal.nome)}
      </span>
    </div>
  );

  return (
    <section aria-label={`Detalhes de ${animal.nome}`} className="bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to="/animais"
          className="inline-block rounded-full border-2 border-marrom px-4 py-1.5 text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
        >
          ← Voltar para os animais
        </Link>

        <article className="mt-4 grid overflow-hidden rounded-3xl border border-marrom/10 bg-branco shadow-sm md:grid-cols-[1.2fr_1fr]">
          <div>{foto}</div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-preto">
                  {animal.nome}
                </h1>
                <p className="mt-1 text-sm capitalize text-preto/60">
                  {animal.tipo} • {idadeTexto(animal)} • {animal.sexo}
                </p>
                <p className="mt-1 text-sm font-bold text-preto/60">
                  Código {animal.codigo} • {animal.raca}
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
                  Código único
                </dt>
                <dd className="mt-1 text-sm font-semibold text-preto">{animal.codigo}</dd>
              </div>
              <div className="rounded-xl border border-marrom/10 p-3">
                <dt className="text-xs font-bold uppercase tracking-wide text-preto/50">
                  Espécie
                </dt>
                <dd className="mt-1 text-sm font-semibold capitalize text-preto">{animal.tipo}</dd>
              </div>
              <div className="rounded-xl border border-marrom/10 p-3">
                <dt className="text-xs font-bold uppercase tracking-wide text-preto/50">
                  Sexo
                </dt>
                <dd className="mt-1 text-sm font-semibold capitalize text-preto">{animal.sexo}</dd>
              </div>
              <div className="rounded-xl border border-marrom/10 p-3">
                <dt className="text-xs font-bold uppercase tracking-wide text-preto/50">
                  Idade
                </dt>
                <dd className="mt-1 text-sm font-semibold text-preto">{idadeTexto(animal)}</dd>
              </div>
              <div className="rounded-xl border border-marrom/10 p-3">
                <dt className="text-xs font-bold uppercase tracking-wide text-preto/50">
                  Raça
                </dt>
                <dd className="mt-1 text-sm font-semibold text-preto">{animal.raca}</dd>
              </div>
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
              <Link
                to={`/animal/${animal.id}/adotar`}
                className="flex-1 rounded-full bg-terracota px-5 py-2.5 text-center text-sm font-bold text-white shadow hover:bg-terracota-dark"
              >
                Quero adotar este animal
              </Link>
              <button
                type="button"
                onClick={() => void compartilhar()}
                className="flex-1 rounded-full border-2 border-marrom px-5 py-2 text-center text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
              >
                {compartilhado ? "Link copiado!" : "Compartilhar"}
              </button>
            </div>
            <a
              href={contato.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="block text-center text-sm font-bold text-terracota hover:underline"
            >
              Chamar no Instagram
            </a>

            <p className="text-xs text-preto/50">{pagina.adocaoNota}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
