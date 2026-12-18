import { useEffect, useState } from "react";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import ModerationDialog from "../components/ModerationDialog";
import { PublicationStatusBadge } from "../components/AnimalStatusBadge";
import {
  animalApi,
  type AdminAnimal,
  type AnimalModerationAction,
  type AnimalPublicationStatus,
} from "../lib/animals";
import { useToast } from "../lib/useToast";

type ModerationTarget = { animal: AdminAnimal; action: AnimalModerationAction };

function ageLabel(animal: AdminAnimal) {
  const parts = [];
  if (animal.idade_anos) parts.push(`${animal.idade_anos} ${animal.idade_anos === 1 ? "ano" : "anos"}`);
  if (animal.idade_meses) parts.push(`${animal.idade_meses} ${animal.idade_meses === 1 ? "mês" : "meses"}`);
  return parts.join(" e ") || (animal.idade_anos === null && animal.idade_meses === null ? "Idade não informada" : "Menos de 1 mês");
}

const actionVerbs: Record<AnimalModerationAction, string> = {
  OCULTAR: "ocultar",
  REEXIBIR: "reexibir",
  REMOVER: "remover",
};

export default function AdminModerationPage() {
  const { notify } = useToast();
  const [animals, setAnimals] = useState<AdminAnimal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [target, setTarget] = useState<ModerationTarget | null>(null);

  useEffect(() => {
    let active = true;
    animalApi.adminAnimals()
      .then((items) => { if (active) setAnimals(items.filter((animal) => animal.status_cadastro === "APROVADO" && ["PUBLICADO", "OCULTO"].includes(animal.status_publicacao))); })
      .catch(() => { if (active) setError("Não foi possível carregar os anúncios para moderação."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function moderate(justificativa: string) {
    if (!target) return false;
    const { animal, action } = target;
    try {
      await animalApi.moderateAnimal(animal.id, action, justificativa);
      setAnimals((current) => {
        if (action === "REMOVER") {
          return current.filter((item) => item.id !== animal.id);
        }
        const status: AnimalPublicationStatus = action === "REEXIBIR" ? "PUBLICADO" : "OCULTO";
        return current.map((item) => item.id === animal.id ? { ...item, status_publicacao: status } : item);
      });
      const message = action === "OCULTAR"
        ? `O anúncio de ${animal.nome} foi ocultado.`
        : action === "REEXIBIR"
          ? `O anúncio de ${animal.nome} voltou para a vitrine.`
          : `O anúncio de ${animal.nome} foi removido definitivamente.`;
      notify("success", message);
      setTarget(null);
      return true;
    } catch {
      notify("error", `Não foi possível ${actionVerbs[action]} o anúncio de ${animal.nome}. Tente novamente.`);
      return false;
    }
  }

  return (
    <section className="min-h-screen px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-6xl">
        <header className="border-b border-marrom/15 pb-7">
          <p className="text-sm font-bold text-terracota">Painel administrativo</p>
          <h1 className="heading-page mt-2">Moderar anúncios</h1>
          <p className="body-copy mt-2 max-w-3xl">Revise a localização e a publicação dos anúncios aprovados. Ocultar retira o anúncio temporariamente da vitrine; reexibir devolve um anúncio oculto à vitrine; remover encerra o anúncio definitivamente. Cada decisão precisa de uma justificativa e fica registrada no histórico.</p>
        </header>

        {loading && <p className="py-10 text-sm text-preto/70" role="status">Carregando anúncios…</p>}
        {!loading && error && <p role="alert" className="mt-6 border-l-4 border-terracota bg-branco p-4 text-sm">{error}</p>}
        {!loading && !error && animals.length === 0 && <p className="mt-6 py-10 text-sm text-preto/70">Não há anúncios aprovados que precisem de moderação.</p>}
        {!loading && !error && animals.length > 0 && (
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {animals.map((animal) => (
              <article key={animal.id} className="overflow-hidden rounded-xl border border-marrom/15 bg-branco">
                <div className="aspect-[16/10] bg-laranja-claro">
                  {animal.foto_url ? <img src={animal.foto_url} alt={`Foto de ${animal.nome}`} className="h-full w-full object-cover" loading="lazy" /> : <div aria-label={`Sem foto para ${animal.nome}`} className="flex h-full items-center justify-center"><span aria-hidden="true" className="flex size-20 items-center justify-center rounded-full bg-terracota text-3xl font-extrabold text-white">{animal.nome.slice(0, 1).toLocaleUpperCase("pt-BR")}</span></div>}
                </div>
                <div className="space-y-4 p-5">
                  <div>
                    <h2 className="heading-card">{animal.nome}</h2>
                    <p className="mt-1 text-sm text-preto/70">{animal.tipo === "CACHORRO" ? "Cachorro" : "Gato"} · {animal.sexo === "MACHO" ? "Macho" : "Fêmea"} · {ageLabel(animal)}</p>
                  </div>
                  <dl className="space-y-2 border-t border-marrom/10 pt-3 text-sm">
                    <div><dt className="inline font-bold text-marrom">Responsável: </dt><dd className="inline text-preto/75">{animal.responsavel_nome}</dd></div>
                    <div><dt className="inline font-bold text-marrom">Localização: </dt><dd className="inline text-preto/75">{animal.localizacao.bairro}, {animal.localizacao.cidade}/{animal.localizacao.uf}</dd></div>
                  </dl>
                  <div className="flex items-center justify-between gap-3 border-t border-marrom/10 pt-3 text-sm">
                    <PublicationStatusBadge status={animal.status_publicacao} size="sm" />
                    <span className="text-preto/60">Anúncio #{animal.id}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 border-t border-marrom/10 pt-3">
                    {animal.status_publicacao === "PUBLICADO" && (
                      <button type="button" onClick={() => setTarget({ animal, action: "OCULTAR" })} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-marrom/20 px-4 py-2 text-sm font-bold text-marrom hover:bg-laranja-claro focus-visible:outline-2 focus-visible:outline-marrom"><EyeOff size={16} aria-hidden="true" />Ocultar</button>
                    )}
                    {animal.status_publicacao === "OCULTO" && (
                      <button type="button" onClick={() => setTarget({ animal, action: "REEXIBIR" })} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-marrom px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-marrom-dark focus-visible:outline-2 focus-visible:outline-marrom"><Eye size={16} aria-hidden="true" />Reexibir na vitrine</button>
                    )}
                    <button type="button" onClick={() => setTarget({ animal, action: "REMOVER" })} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-terracota/40 px-4 py-2 text-sm font-bold text-terracota hover:bg-terracota/5 focus-visible:outline-2 focus-visible:outline-terracota"><Trash2 size={16} aria-hidden="true" />Remover definitivamente</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
      <ModerationDialog
        open={target !== null}
        animalName={target?.animal.nome ?? "anúncio"}
        action={target?.action ?? "OCULTAR"}
        onCancel={() => setTarget(null)}
        onConfirm={moderate}
      />
    </section>
  );
}
