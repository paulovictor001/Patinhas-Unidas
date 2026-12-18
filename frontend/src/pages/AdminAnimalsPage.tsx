import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Pencil, Trash2 } from "lucide-react";
import AdminAnimalCard from "../components/AdminAnimalCard";
import ConfirmDialog from "../components/ConfirmDialog";
import { animalApi, type AdminAnimal } from "../lib/animals";
import { routes } from "../lib/routes";
import { useAuth } from "../lib/useAuth";
import { useToast } from "../lib/useToast";

export default function AdminAnimalsPage({ administrativeOnly = false }: { administrativeOnly?: boolean }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const [animals, setAnimals] = useState<AdminAnimal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [animalToRemove, setAnimalToRemove] = useState<AdminAnimal | null>(null);

  useEffect(() => {
    let active = true;
    (administrativeOnly ? animalApi.adminCreatedAnimals() : animalApi.adminAnimals())
      .then((items) => { if (active) setAnimals(items); })
      .catch(() => { if (active) setError("Não foi possível carregar os animais cadastrados."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [administrativeOnly]);

  async function removeAnimal(animal: AdminAnimal) {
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
    <section className="min-h-screen px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-6xl">
        <header className="border-b border-marrom/15 pb-7">
          <p className="text-sm font-bold text-terracota">Painel administrativo</p>
          <h1 className="heading-page mt-2">{administrativeOnly ? "Animais cadastrados pelo administrativo" : "Animais cadastrados"}</h1>
          <p className="body-copy mt-2">{administrativeOnly ? "Animais incluídos pela equipe administrativa da Patinhas Unidas." : "Consulte os animais e identifique quem fez cada cadastro."}</p>
          <nav aria-label="Listas de animais" className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
            <Link to={routes.adminAnimals} aria-current={!administrativeOnly ? "page" : undefined} className="rounded-lg border border-marrom/20 px-4 py-2 text-marrom hover:bg-laranja-claro">Todos os animais</Link>
            <Link to={routes.adminCreatedAnimals} aria-current={administrativeOnly ? "page" : undefined} className="rounded-lg border border-marrom/20 px-4 py-2 text-marrom hover:bg-laranja-claro">Cadastrados pelo administrativo</Link>
          </nav>
        </header>

        {loading && <p className="py-10 text-sm text-preto/70" role="status">Carregando animais…</p>}
        {!loading && error && <p role="alert" className="mt-6 border-l-4 border-terracota bg-branco p-4 text-sm">{error}</p>}
        {!loading && !error && animals.length === 0 && <p className="mt-6 py-10 text-sm text-preto/70">{administrativeOnly ? "Ainda não há animais cadastrados pelo administrativo." : "Ainda não há animais cadastrados."}</p>}
        {!loading && !error && animals.length > 0 && (
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {animals.map((animal) => (
              <AdminAnimalCard
                key={animal.id}
                animal={animal}
                to={routes.adminAnimal(animal.id)}
                actions={
                  animal.responsavel_id === user?.id ? (
                    <>
                      <Link to={routes.adminEditAnimal(animal.id)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-marrom/20 px-4 py-2 text-sm font-bold text-marrom hover:bg-laranja-claro focus-visible:outline-2 focus-visible:outline-marrom"><Pencil size={16} aria-hidden="true" />Editar cadastro</Link>
                      <button type="button" onClick={() => setAnimalToRemove(animal)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-terracota/40 px-4 py-2 text-sm font-bold text-terracota hover:bg-terracota/5 focus-visible:outline-2 focus-visible:outline-terracota"><Trash2 size={16} aria-hidden="true" />Excluir animal</button>
                    </>
                  ) : undefined
                }
              />
            ))}
          </div>
        )}
      </div>
      <ConfirmDialog
        open={animalToRemove !== null}
        title={`Excluir ${animalToRemove?.nome ?? "animal"}?`}
        description="O animal sairá da vitrine pública e do painel administrativo. O histórico será preservado e essa exclusão não poderá ser desfeita por aqui."
        onCancel={() => setAnimalToRemove(null)}
        onConfirm={() => animalToRemove ? removeAnimal(animalToRemove) : Promise.resolve()}
      />
    </section>
  );
}
