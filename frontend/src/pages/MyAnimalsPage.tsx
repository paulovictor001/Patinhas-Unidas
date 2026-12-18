import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Pencil, Plus, Trash2 } from "lucide-react";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  PublicationStatusBadge,
  RegistrationStatusBadge,
} from "../components/AnimalStatusBadge";
import { animalApi, type AccountAnimal } from "../lib/animals";
import { routes } from "../lib/routes";
import { useToast } from "../lib/useToast";

function formatAge(animal: AccountAnimal) {
  const parts: string[] = [];
  if (animal.idade_anos) {
    parts.push(`${animal.idade_anos} ${animal.idade_anos === 1 ? "ano" : "anos"}`);
  }
  if (animal.idade_meses) {
    parts.push(`${animal.idade_meses} ${animal.idade_meses === 1 ? "mês" : "meses"}`);
  }
  return parts.length ? parts.join(" e ") : "Idade não informada";
}

export default function MyAnimalsPage() {
  const [animals, setAnimals] = useState<AccountAnimal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [animalToRemove, setAnimalToRemove] = useState<AccountAnimal | null>(null);
  const { notify } = useToast();

  useEffect(() => {
    let active = true;
    animalApi.myAnimals()
      .then((items) => {
        if (active) {
          setAnimals(items);
          setError("");
        }
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar seus animais. Tente novamente.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [reloadCount]);

  async function removeAnimal(animal: AccountAnimal) {
    try {
      await animalApi.removeAnimal(animal.id);
      setAnimals((current) => current.filter((item) => item.id !== animal.id));
      notify("success", `${animal.nome} foi excluído.`);
    } catch {
      notify("error", `Não foi possível excluir ${animal.nome}. Tente novamente.`);
    } finally {
      setAnimalToRemove(null);
    }
  }

  return (
    <section className="min-h-screen bg-creme px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col items-start gap-5 border-b border-marrom/15 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="heading-page">Meus animais</h1>
            <p className="body-copy mt-3 max-w-2xl">
              Acompanhe seus cadastros, a aprovação e a situação de cada animal na vitrine. Abra um card para ver os detalhes e o motivo de uma rejeição.
            </p>
          </div>
          <Link
            to={routes.newAnimal}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-terracota px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
          >
            <Plus size={18} aria-hidden="true" />
            Cadastrar animal
          </Link>
        </header>

        {loading && (
          <p className="py-10 text-sm text-preto/70" role="status" aria-live="polite">
            Carregando seus animais…
          </p>
        )}

        {!loading && error && (
          <div className="mt-8 border-l-4 border-terracota bg-branco px-5 py-4" role="alert">
            <p className="font-semibold text-preto">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setReloadCount((current) => current + 1);
              }}
              className="mt-3 rounded font-bold text-terracota underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracota"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !error && animals.length === 0 && (
          <div className="mt-8 border-y border-marrom/15 py-10 sm:py-14">
            <h2 className="heading-section">Sua história de adoção começa aqui</h2>
            <p className="body-copy mt-4 max-w-xl">
              Você ainda não cadastrou animais. Quando fizer isso, poderá acompanhar a análise e a publicação nesta página.
            </p>
            <Link
              to={routes.newAnimal}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-terracota px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
            >
              Cadastrar o primeiro animal <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        )}

        {!loading && !error && animals.length > 0 && (
          <section className="mt-8" aria-labelledby="animal-list-heading">
            <h2 id="animal-list-heading" className="heading-section">Seus cadastros</h2>
            <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              {animals.map((animal) => (
                <li
                  key={animal.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-marrom/15 bg-branco transition-colors hover:border-marrom/40 focus-within:border-marrom/60"
                >
                  <Link
                    to={routes.myAnimal(animal.id)}
                    aria-label={`Ver detalhes de ${animal.nome}`}
                    className="block flex-1 rounded-t-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom"
                  >
                    <div className="aspect-[16/10] bg-laranja-claro">
                      {animal.foto_url ? (
                        <img src={animal.foto_url} alt={`Foto de ${animal.nome}`} className="h-full w-full object-cover" loading="lazy" />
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
                        <h3 className="heading-card break-words">{animal.nome}</h3>
                        <p className="mt-1 text-sm text-preto/70">
                          {animal.tipo === "CACHORRO" ? "Cachorro" : "Gato"} · {animal.sexo === "MACHO" ? "Macho" : "Fêmea"} · {formatAge(animal)}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <RegistrationStatusBadge status={animal.status_cadastro} size="sm" />
                        <PublicationStatusBadge status={animal.status_publicacao} size="sm" />
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-terracota underline-offset-4 group-hover:underline">
                        Ver detalhes
                        <ArrowRight size={15} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                  <div className="flex flex-wrap gap-2 border-t border-marrom/10 p-5 pt-4">
                    <Link
                      to={routes.editAnimal(animal.id)}
                      aria-label={`Editar cadastro de ${animal.nome}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-marrom/20 bg-branco px-4 py-2.5 text-sm font-bold text-marrom transition-colors hover:bg-laranja-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom"
                    >
                      <Pencil size={16} aria-hidden="true" />
                      Editar cadastro
                    </Link>
                    <button
                      type="button"
                      onClick={() => setAnimalToRemove(animal)}
                      aria-label={`Excluir animal ${animal.nome}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-terracota/40 px-4 py-2.5 text-sm font-bold text-terracota hover:bg-terracota/5 focus-visible:outline-2 focus-visible:outline-terracota"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      Excluir animal
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <ConfirmDialog
        open={animalToRemove !== null}
        title={`Excluir ${animalToRemove?.nome ?? "animal"}?`}
        description="O animal sairá da vitrine pública e do seu painel. O histórico será preservado e essa exclusão não poderá ser desfeita por aqui."
        onCancel={() => setAnimalToRemove(null)}
        onConfirm={() => animalToRemove ? removeAnimal(animalToRemove) : Promise.resolve()}
      />
    </section>
  );
}
