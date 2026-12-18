import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Check, MapPin, RotateCw, ShieldCheck, X } from "lucide-react";
import ApprovalConfirmDialog from "../components/ApprovalConfirmDialog";
import { RegistrationStatusBadge } from "../components/AnimalStatusBadge";
import { animalApi, type AdminAnimal, type AnimalDecision } from "../lib/animals";
import { useToast } from "../lib/useToast";

function idade(animal: AdminAnimal) {
  const partes = [];
  if (animal.idade_anos !== null) partes.push(`${animal.idade_anos} ${animal.idade_anos === 1 ? "ano" : "anos"}`);
  if (animal.idade_meses !== null) partes.push(`${animal.idade_meses} ${animal.idade_meses === 1 ? "mês" : "meses"}`);
  return partes.join(" e ") || "Idade não informada";
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt className="text-xs font-bold text-marrom">{label}</dt><dd className="mt-1 text-sm leading-relaxed text-preto/80">{children || "Não informado"}</dd></div>;
}

export default function AdminApprovalsPage() {
  const { notify } = useToast();
  const [animals, setAnimals] = useState<AdminAnimal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [rejecting, setRejecting] = useState<AdminAnimal | null>(null);
  const [approving, setApproving] = useState<AdminAnimal | null>(null);
  const [justification, setJustification] = useState("");

  const loadAnimals = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setAnimals(await animalApi.pendingAnimals()); }
    catch { setError("Não foi possível carregar os anúncios pendentes. Atualize a lista para tentar novamente."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadAnimals(); }, [loadAnimals]);

  async function decide(animal: AdminAnimal, decision: AnimalDecision, note = ""): Promise<boolean> {
    setBusyId(animal.id);
    try {
      await animalApi.decideAnimal(animal.id, decision, note);
      setAnimals((current) => current.filter((item) => item.id !== animal.id));
      notify("success", decision === "APROVADO" ? `${animal.nome} foi aprovado e já pode aparecer na vitrine.` : `O cadastro de ${animal.nome} foi rejeitado.`);
      setRejecting(null);
      setJustification("");
      return true;
    } catch {
      notify("error", `Não foi possível ${decision === "APROVADO" ? "aprovar" : "rejeitar"} ${animal.nome}. Atualize a lista e tente novamente.`);
      return false;
    } finally { setBusyId(null); }
  }

  return (
    <section className="min-h-screen px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-6xl">
        <header className="flex flex-wrap items-end justify-between gap-5 border-b border-marrom/15 pb-7">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-terracota"><ShieldCheck size={17} aria-hidden="true" /> Revisão de anúncios</p>
            <h1 className="heading-page mt-2">Aprovação de animais</h1>
            <p className="body-copy mt-2 max-w-2xl">Confira os dados enviados pelos contribuintes antes de publicar os animais na vitrine.</p>
          </div>
          <button type="button" onClick={() => void loadAnimals()} disabled={loading} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-marrom/20 px-4 py-2 text-sm font-bold text-marrom hover:bg-laranja-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom disabled:opacity-60">
            <RotateCw size={16} aria-hidden="true" /> Atualizar fila
          </button>
        </header>

        {!loading && !error && <p className="mt-6 text-sm text-preto/70" aria-live="polite">{animals.length} {animals.length === 1 ? "cadastro aguarda" : "cadastros aguardam"} análise</p>}
        {loading && <p className="py-12 text-sm text-preto/70" role="status">Carregando cadastros pendentes…</p>}
        {!loading && error && <div role="alert" className="mt-7 border-l-4 border-terracota bg-branco p-5"><p className="text-sm leading-relaxed">{error}</p><button type="button" onClick={() => void loadAnimals()} className="mt-3 font-bold text-terracota underline underline-offset-4">Tentar novamente</button></div>}
        {!loading && !error && animals.length === 0 && <div className="mt-7 border-y border-marrom/15 py-12"><h2 className="heading-card">Fila em dia</h2><p className="mt-2 text-sm text-preto/70">Nenhum anúncio de contribuinte aguarda aprovação.</p></div>}

        <div className="mt-6 space-y-7">
          {animals.map((animal) => (
            <article key={animal.id} aria-labelledby={`animal-${animal.id}`} className="overflow-hidden border border-marrom/15 bg-branco shadow-sm">
              <div className="grid md:grid-cols-[minmax(15rem,0.8fr)_1.2fr]">
                <div className="min-h-64 bg-laranja-claro md:min-h-full">
                  {animal.foto_url ? <img src={animal.foto_url} alt={`Foto de ${animal.nome}`} className="h-full max-h-[30rem] min-h-64 w-full object-cover" /> : <div className="flex h-full min-h-64 items-center justify-center text-6xl font-extrabold text-terracota" aria-label={`Sem foto para ${animal.nome}`}>{animal.nome.slice(0, 1).toLocaleUpperCase("pt-BR")}</div>}
                </div>
                <div className="p-5 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-marrom/10 pb-4">
                    <div><h2 id={`animal-${animal.id}`} className="heading-card">{animal.nome}</h2><p className="mt-1 text-sm text-preto/70">{animal.tipo === "CACHORRO" ? "Cachorro" : "Gato"} · {animal.sexo === "MACHO" ? "Macho" : "Fêmea"} · {idade(animal)}</p></div>
                    <RegistrationStatusBadge status="AGUARDANDO_APROVACAO" size="sm" />
                  </div>
                  <p className="mt-4 text-sm text-preto/75">Enviado por <strong>{animal.responsavel_nome}</strong> · {new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(new Date(animal.criado_em))}</p>
                  {animal.analise?.decisao === "REJEITADO" && (
                    <div className="mt-4 rounded-lg border-l-4 border-terracota bg-terracota/5 px-4 py-3">
                      <p className="text-xs font-extrabold text-terracota">Reenviado após rejeição</p>
                      <p className="mt-1 text-sm leading-relaxed text-preto/80">
                        Motivo anterior: {animal.analise.justificativa.trim() || "não informado"}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-preto/60">
                        Rejeitado em {new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(new Date(animal.analise.analisado_em))}
                      </p>
                    </div>
                  )}
                  <div className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                    <Item label="Personalidade">{animal.personalidade}</Item>
                    <Item label="Condições físicas">{animal.condicoes_fisicas}</Item>
                    <Item label="Doenças ou cuidados">{animal.doencas || "Nenhuma informada"}</Item>
                    <Item label="Saúde">{`Vermifugado: ${animal.vermifugado ? "sim" : "não"} · Castrado: ${animal.castrado ? "sim" : "não"}`}</Item>
                    <Item label="Disponíveis para adoção">{animal.quantidade_disponivel}</Item>
                    <Item label="Localização"><span className="inline-flex items-start gap-1"><MapPin size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{animal.localizacao.bairro}, {animal.localizacao.cidade}/{animal.localizacao.uf}</span></Item>
                  </div>
                  <div className="mt-5 border-t border-marrom/10 pt-4"><h3 className="text-xs font-bold text-marrom">Sobre o animal</h3><p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-preto/80">{animal.descricao || "Descrição não informada."}</p></div>

                  {rejecting?.id === animal.id && <form className="mt-5 border-l-4 border-terracota bg-creme p-4" onSubmit={(event) => { event.preventDefault(); void decide(animal, "REJEITADO", justification); }}>
                    <label htmlFor={`justificativa-${animal.id}`} className="block text-sm font-bold text-marrom">Motivo da rejeição <span className="font-normal text-preto/65">(opcional)</span></label>
                    <textarea id={`justificativa-${animal.id}`} value={justification} onChange={(event) => setJustification(event.target.value)} rows={3} maxLength={2000} className="mt-2 w-full rounded-lg border border-marrom/25 bg-white p-3 text-sm focus-visible:outline-2 focus-visible:outline-marrom" placeholder="Explique o que precisa ser ajustado para orientar o contribuinte." />
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button type="submit" disabled={busyId !== null} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-terracota px-4 py-2 text-sm font-bold text-white hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota disabled:opacity-60"><X size={16} aria-hidden="true" />{busyId === animal.id ? "Rejeitando…" : "Confirmar rejeição"}</button>
                      <button type="button" disabled={busyId !== null} onClick={() => { setRejecting(null); setJustification(""); }} className="min-h-11 rounded-lg border border-marrom/20 px-4 py-2 text-sm font-bold text-marrom hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom">Cancelar</button>
                    </div>
                  </form>}

                  {rejecting?.id !== animal.id && <div className="mt-6 flex flex-wrap gap-3 border-t border-marrom/10 pt-5">
                    <button type="button" disabled={busyId !== null} onClick={() => setApproving(animal)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-marrom px-5 py-2 text-sm font-bold text-white hover:bg-marrom-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom disabled:opacity-60"><Check size={17} aria-hidden="true" />Aprovar e publicar</button>
                    <button type="button" disabled={busyId !== null} onClick={() => { setRejecting(animal); setJustification(""); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-terracota/50 px-5 py-2 text-sm font-bold text-terracota hover:bg-terracota/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota disabled:opacity-60"><X size={17} aria-hidden="true" />Rejeitar cadastro</button>
                  </div>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      <ApprovalConfirmDialog
        open={approving !== null}
        animalName={approving?.nome ?? "este animal"}
        onCancel={() => setApproving(null)}
        onConfirm={async () => {
          if (!approving) return true;
          const saved = await decide(approving, "APROVADO");
          if (saved) setApproving(null);
          return saved;
        }}
      />
    </section>
  );
}
