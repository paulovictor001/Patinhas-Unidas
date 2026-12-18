import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import {
  PublicationStatusBadge,
  RegistrationStatusBadge,
} from "./AnimalStatusBadge";
import { formatAnimalAge, type AdminAnimal } from "../lib/animals";

/**
 * Card administrativo de animal, compartilhado pela lista geral de animais e
 * pela página de detalhe do contribuinte.
 *
 * A área da imagem e das informações é um único link para o detalhe; as ações
 * opcionais ficam fora do link para manter os elementos interativos válidos.
 */
export default function AdminAnimalCard({
  animal,
  to,
  showResponsavel = true,
  headingLevel = "h2",
  actions,
}: {
  animal: AdminAnimal;
  to: string;
  showResponsavel?: boolean;
  headingLevel?: "h2" | "h3";
  actions?: ReactNode;
}) {
  const Heading = headingLevel;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-marrom/15 bg-branco transition-colors hover:border-marrom/40 focus-within:border-marrom/60">
      <Link
        to={to}
        aria-label={`Ver detalhes de ${animal.nome}`}
        className="block flex-1 rounded-t-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom"
      >
        <div className="aspect-[16/10] bg-laranja-claro">
          {animal.foto_url ? (
            <img
              src={animal.foto_url}
              alt={`Foto de ${animal.nome}`}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div aria-label={`Sem foto para ${animal.nome}`} className="flex h-full items-center justify-center">
              <span aria-hidden="true" className="flex h-20 w-20 items-center justify-center rounded-full bg-terracota text-3xl font-extrabold text-white">
                {animal.nome.slice(0, 1).toLocaleUpperCase("pt-BR")}
              </span>
            </div>
          )}
        </div>
        <div className="space-y-3 p-5">
          <div>
            <Heading className="heading-card break-words">{animal.nome}</Heading>
            <p className="mt-1 text-sm text-preto/70">
              {animal.tipo === "CACHORRO" ? "Cachorro" : "Gato"} · {animal.sexo === "MACHO" ? "Macho" : "Fêmea"} · {formatAnimalAge(animal)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <RegistrationStatusBadge status={animal.status_cadastro} size="sm" />
            <PublicationStatusBadge status={animal.status_publicacao} size="sm" />
          </div>
          <dl className="space-y-2 border-t border-marrom/10 pt-3 text-sm">
            {showResponsavel && (
              <div>
                <dt className="inline font-bold text-marrom">Cadastrado por: </dt>
                <dd className="inline text-preto/75">
                  {animal.responsavel_perfil === "ADMINISTRADOR"
                    ? "Administrativo"
                    : `Contribuinte: ${animal.responsavel_nome}`}
                </dd>
              </div>
            )}
            <div>
              <dt className="inline font-bold text-marrom">Localização: </dt>
              <dd className="inline text-preto/75">
                {animal.localizacao.bairro}, {animal.localizacao.cidade}/{animal.localizacao.uf}
              </dd>
            </div>
          </dl>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-terracota underline-offset-4 group-hover:underline">
            Ver detalhes
            <ArrowRight size={15} aria-hidden="true" />
          </span>
        </div>
      </Link>
      {actions && (
        <div className="flex flex-wrap gap-3 border-t border-marrom/10 p-5 pt-4">
          {actions}
        </div>
      )}
    </article>
  );
}
