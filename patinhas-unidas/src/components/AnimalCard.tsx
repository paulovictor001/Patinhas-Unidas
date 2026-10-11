import { Link } from "react-router";
import { idadeTexto, type Animal } from "../data/content";
import { urlFor } from "../lib/sanity";

function iniciais(nome: string): string {
  return nome.slice(0, 1).toUpperCase();
}

export default function AnimalCard({ animal }: { animal: Animal }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-marrom/10 bg-branco shadow-sm transition hover:shadow-md">
      {animal.foto ? (
        <img
          src={urlFor(animal.foto)}
          alt={animal.foto.alt ?? `Foto de ${animal.nome}`}
          className="h-64 w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-64 items-center justify-center bg-gradient-to-br from-laranja-claro via-creme to-laranja/30"
        >
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-terracota text-4xl font-extrabold text-white shadow">
            {iniciais(animal.nome)}
          </span>
        </div>
      )}
      <div className="space-y-2 p-6 text-center sm:p-8">
        <h3 className="text-2xl font-extrabold text-preto">{animal.nome}</h3>
        <p className="text-sm font-bold text-preto/50">Código {animal.codigo}</p>
        <p className="text-base text-preto/60">
          {idadeTexto(animal)} • {animal.sexo} • {animal.raca}
        </p>
        <Link
          to={`/animal/${animal.id}`}
          className="mt-4 block rounded-full bg-terracota px-4 py-3 text-base font-bold text-white hover:bg-terracota-dark"
        >
          Quero adotar
        </Link>
      </div>
    </article>
  );
}
