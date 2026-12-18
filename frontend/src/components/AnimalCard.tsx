import { Link } from "react-router";
import { idadeTexto, type Animal } from "../data/content";
import { formatAnimalAge, type PublicAnimal } from "../lib/animals";
import { routes } from "../lib/routes";

function iniciais(nome: string): string {
  return nome.slice(0, 1).toUpperCase();
}

type AnimalCardAnimal = Animal | PublicAnimal;

function isPublicAnimal(animal: AnimalCardAnimal): animal is PublicAnimal {
  return "fotos" in animal;
}

export default function AnimalCard({ animal }: { animal: AnimalCardAnimal }) {
  let fotoSrc: string | undefined;
  let fotoAlt: string;
  let identificacao: string;
  let resumo: string;

  if (isPublicAnimal(animal)) {
    fotoSrc = animal.fotos[0];
    fotoAlt = `Foto de ${animal.nome}`;
    identificacao = `${animal.localizacao.bairro}, ${animal.localizacao.cidade}/${animal.localizacao.uf}`;
    resumo = [
      animal.tipo === "CACHORRO" ? "Cachorro" : "Gato",
      animal.sexo === "MACHO" ? "Macho" : "Fêmea",
      formatAnimalAge(animal),
    ].join(" • ");
  } else {
    fotoSrc = animal.foto?.src;
    fotoAlt = animal.foto?.alt ?? `Foto de ${animal.nome}`;
    identificacao = `Código ${animal.codigo}`;
    resumo = `${idadeTexto(animal)} • ${animal.sexo} • ${animal.raca}`;
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-marrom/10 bg-branco shadow-sm transition hover:shadow-md">
      {fotoSrc ? (
        <img
          src={fotoSrc}
          alt={fotoAlt}
          className="h-74 w-full object-cover object-top"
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
        <h3 className="heading-card">{animal.nome}</h3>
        <p className="text-sm font-bold text-preto/50">{identificacao}</p>
        <p className="text-sm text-preto/70">{resumo}</p>
        <Link
          to={routes.animal(animal.id)}
          className="mt-4 block rounded-full bg-terracota px-4 py-3 text-base font-bold text-white hover:bg-terracota-dark"
        >
          Quero adotar
        </Link>
      </div>
    </article>
  );
}
