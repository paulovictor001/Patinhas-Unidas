import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ExternalLink,
  MapPin,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  PublicationStatusBadge,
  RegistrationStatusBadge,
} from "../components/AnimalStatusBadge";
import { ApiError } from "../lib/api";
import {
  animalApi,
  type AccountAnimalDetail,
  type AdminAnimalDetail,
  type AnimalAnalysis,
  type AnimalRegistrationStatus,
} from "../lib/animals";
import { routes } from "../lib/routes";
import { useAuth } from "../lib/useAuth";
import { useToast } from "../lib/useToast";

type AnimalDetail = AccountAnimalDetail | AdminAnimalDetail;

const statusGuidance: Record<AnimalRegistrationStatus, string> = {
  AGUARDANDO_APROVACAO:
    "O cadastro está na fila de análise. O anúncio entra na vitrine somente depois da aprovação da equipe.",
  APROVADO:
    "Cadastro aprovado pela equipe. O animal permanece na vitrine enquanto a publicação estiver ativa.",
  REJEITADO:
    "O cadastro foi rejeitado. Ajuste as informações indicadas e salve novamente: ele volta para a fila de aprovação.",
};

function formatAge(animal: AnimalDetail) {
  const parts: string[] = [];
  if (animal.idade_anos) {
    parts.push(`${animal.idade_anos} ${animal.idade_anos === 1 ? "ano" : "anos"}`);
  }
  if (animal.idade_meses) {
    parts.push(`${animal.idade_meses} ${animal.idade_meses === 1 ? "mês" : "meses"}`);
  }
  if (parts.length) return parts.join(" e ");
  return animal.idade_anos === null && animal.idade_meses === null
    ? "Idade não informada"
    : "Menos de 1 mês";
}

function formatDate(value: string, withTime = false) {
  return new Intl.DateTimeFormat(
    "pt-BR",
    withTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" },
  ).format(new Date(value));
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-bold uppercase tracking-wide text-marrom">{label}</dt>
      <dd className="mt-1 text-sm leading-relaxed text-preto/80">{children || "Não informado"}</dd>
    </div>
  );
}

function AnalysisCallout({ analise, awaitingNewReview }: { analise: AnimalAnalysis; awaitingNewReview: boolean }) {
  const rejected = analise.decisao === "REJEITADO";
  const Icon = rejected ? ShieldAlert : ShieldCheck;

  return (
    <section
      aria-labelledby="analysis-heading"
      className={`rounded-xl border border-l-4 p-5 ${
        rejected ? "border-terracota/25 border-l-terracota bg-terracota/5" : "border-marrom/20 border-l-marrom bg-creme"
      }`}
    >
      <h2
        id="analysis-heading"
        className={`flex items-center gap-2 text-sm font-extrabold ${rejected ? "text-terracota" : "text-marrom"}`}
      >
        <Icon size={17} aria-hidden="true" />
        {rejected ? "Motivo da rejeição" : "Cadastro aprovado na análise"}
      </h2>
      {rejected ? (
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-preto/80">
          {analise.justificativa.trim() ||
            "A equipe não registrou um motivo detalhado. Revise as informações do cadastro e salve novamente para enviar à análise."}
        </p>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-preto/80">
          A equipe aprovou este cadastro na análise.
        </p>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-preto/60">
        <CalendarDays size={14} aria-hidden="true" />
        Analisado em {formatDate(analise.analisado_em, true)}
      </p>
      {awaitingNewReview && (
        <p className="mt-3 rounded-lg bg-branco/70 px-3 py-2 text-xs font-semibold text-marrom">
          Este cadastro foi reenviado e aguarda uma nova análise da equipe.
        </p>
      )}
    </section>
  );
}

export default function AnimalDetailPage({ admin = false }: { admin?: boolean }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const [animal, setAnimal] = useState<AnimalDetail | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(!id);
  const [reloadCount, setReloadCount] = useState(0);
  const [removing, setRemoving] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(0);

  const listRoute = admin ? routes.adminAnimals : routes.myAnimals;
  const editRoute = admin ? routes.adminEditAnimal : routes.editAnimal;
  const backLabel = admin ? "Voltar para animais cadastrados" : "Voltar para meus animais";

  useEffect(() => {
    if (!id) return;
    let active = true;
    const request = admin ? animalApi.adminAnimal(id) : animalApi.myAnimal(id);
    request
      .then((data) => {
        if (!active) return;
        setAnimal(data);
        setNotFound(false);
        setError("");
      })
      .catch((cause) => {
        if (!active) return;
        setAnimal(null);
        if (cause instanceof ApiError && cause.status === 404) {
          setNotFound(true);
        } else {
          setError("Não foi possível carregar este animal. Tente novamente.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [admin, id, reloadCount]);

  async function removeAnimal() {
    if (!animal) return;
    try {
      await animalApi.removeAnimal(animal.id);
      notify("success", `${animal.nome} foi excluído.`);
      navigate(listRoute);
    } catch {
      notify("error", `Não foi possível excluir ${animal.nome}. Tente novamente.`);
    } finally {
      setRemoving(false);
    }
  }

  const adminAnimal = admin && animal && "responsavel_id" in animal ? animal : null;
  const canManage = admin ? adminAnimal?.responsavel_id === user?.id : Boolean(animal);
  const ownerPhotos = !admin && animal && "fotos" in animal ? animal.fotos : [];
  const photoIndex = Math.min(selectedPhoto, Math.max(0, ownerPhotos.length - 1));
  const currentPhoto = ownerPhotos[photoIndex];
  const displayedPhotoUrl = currentPhoto?.url ?? animal?.foto_url ?? null;

  return (
    <section className="min-h-screen bg-creme px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          to={listRoute}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-marrom underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marrom"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          {backLabel}
        </Link>

        {loading && (
          <p className="py-12 text-sm text-preto/70" role="status" aria-live="polite">
            Carregando informações do animal…
          </p>
        )}

        {!loading && notFound && (
          <div className="mt-8 border-y border-marrom/15 py-12">
            <h1 className="heading-section">Animal não encontrado</h1>
            <p className="body-copy mt-4 max-w-xl">
              Este cadastro não existe mais ou foi retirado do painel. Volte para a lista para consultar os animais disponíveis.
            </p>
            <Link
              to={listRoute}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-terracota px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
            >
              Ir para a lista <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        )}

        {!loading && error && (
          <div className="mt-8 border-l-4 border-terracota bg-branco px-5 py-4" role="alert">
            <p className="font-semibold text-preto">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError("");
                setNotFound(false);
                setReloadCount((current) => current + 1);
              }}
              className="mt-3 rounded font-bold text-terracota underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracota"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !error && !notFound && animal && (
          <>
            <header className="mt-4 border-b border-marrom/15 pb-7">
              <p className="text-sm font-bold text-terracota">
                {admin ? "Painel administrativo" : "Meu animal"}
              </p>
              <h1 className="heading-page mt-2 break-words">{animal.nome}</h1>
              <p className="body-copy mt-3">
                {animal.tipo === "CACHORRO" ? "Cachorro" : "Gato"} ·{" "}
                {animal.sexo === "MACHO" ? "Macho" : "Fêmea"} · {formatAge(animal)} ·{" "}
                {animal.quantidade_disponivel}{" "}
                {animal.quantidade_disponivel === 1 ? "disponível" : "disponíveis"} para adoção
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <RegistrationStatusBadge status={animal.status_cadastro} />
                <PublicationStatusBadge status={animal.status_publicacao} />
              </div>
            </header>

            <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="space-y-3">
                <div className="overflow-hidden rounded-xl border border-marrom/15 bg-branco">
                  <div className="aspect-[4/3] bg-laranja-claro">
                    {displayedPhotoUrl ? (
                      <img
                        src={displayedPhotoUrl}
                        alt={`Foto de ${animal.nome}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center" aria-label={`Sem foto para ${animal.nome}`}>
                        <span
                          aria-hidden="true"
                          className="flex size-24 items-center justify-center rounded-full bg-terracota text-4xl font-extrabold text-white"
                        >
                          {animal.nome.slice(0, 1).toLocaleUpperCase("pt-BR")}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                {ownerPhotos.length > 1 && (
                  <ul aria-label={`Fotos de ${animal.nome}`} className="flex gap-2 overflow-x-auto pb-1">
                    {ownerPhotos.map((foto, index) => (
                      <li key={foto.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedPhoto(index)}
                          aria-label={`Ver foto ${index + 1} de ${ownerPhotos.length}`}
                          aria-pressed={index === photoIndex}
                          className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota ${
                            index === photoIndex ? "border-terracota" : "border-transparent opacity-75 hover:opacity-100"
                          }`}
                        >
                          <img src={foto.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-5">
                <section
                  aria-labelledby="status-heading"
                  className="rounded-xl border border-marrom/15 bg-branco p-5"
                >
                  <h2 id="status-heading" className="text-xs font-bold uppercase tracking-wide text-marrom">
                    Situação do cadastro
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-preto/80">
                    {statusGuidance[animal.status_cadastro]}
                  </p>
                  <dl className="mt-4 space-y-2 border-t border-marrom/10 pt-4 text-sm">
                    <div>
                      <dt className="inline font-bold text-marrom">Cadastro: </dt>
                      <dd className="inline text-preto/80">
                        <RegistrationStatusBadge status={animal.status_cadastro} size="sm" />
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <dt className="font-bold text-marrom">Vitrine:</dt>
                      <dd>
                        <PublicationStatusBadge status={animal.status_publicacao} size="sm" />
                      </dd>
                    </div>
                    {adminAnimal && (
                      <div>
                        <dt className="inline font-bold text-marrom">Cadastrado por: </dt>
                        <dd className="inline text-preto/80">
                          {adminAnimal.responsavel_perfil === "ADMINISTRADOR"
                            ? `Administrativo (${adminAnimal.responsavel_nome})`
                            : `Contribuinte ${adminAnimal.responsavel_nome}`}
                        </dd>
                      </div>
                    )}
                  </dl>
                  {animal.status_publicacao === "PUBLICADO" && (
                    <Link
                      to={routes.animal(animal.id)}
                      className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-terracota underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracota"
                    >
                      Ver anúncio na vitrine
                      <ExternalLink size={15} aria-hidden="true" />
                    </Link>
                  )}
                </section>

                {animal.analise && (
                  <AnalysisCallout
                    analise={animal.analise}
                    awaitingNewReview={
                      animal.analise.decisao === "REJEITADO" &&
                      animal.status_cadastro === "AGUARDANDO_APROVACAO"
                    }
                  />
                )}
              </div>
            </div>

            <section aria-labelledby="details-heading" className="mt-8">
              <h2 id="details-heading" className="heading-section">
                Informações do animal
              </h2>
              <dl className="mt-5 grid gap-x-8 gap-y-6 rounded-xl border border-marrom/15 bg-branco p-5 sm:grid-cols-2 lg:grid-cols-3">
                <Item label="Personalidade">{animal.personalidade}</Item>
                <Item label="Condições físicas">{animal.condicoes_fisicas}</Item>
                <Item label="Doenças ou cuidados">{animal.doencas || "Nenhuma informada"}</Item>
                <Item label="Saúde">
                  {animal.vermifugado ? "Vermifugado" : "Não vermifugado"} ·{" "}
                  {animal.castrado ? "Castrado" : "Não castrado"}
                </Item>
                <Item label="Disponíveis para adoção">{animal.quantidade_disponivel}</Item>
                <Item label="Localização">
                  <span className="inline-flex items-start gap-1.5">
                    <MapPin size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                    {animal.localizacao.bairro}, {animal.localizacao.cidade}/{animal.localizacao.uf}
                  </span>
                </Item>
              </dl>
              <div className="mt-5 rounded-xl border border-marrom/15 bg-branco p-5">
                <h3 className="text-xs font-bold uppercase tracking-wide text-marrom">Sobre o animal</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-preto/80">
                  {animal.descricao || "Descrição não informada."}
                </p>
              </div>
            </section>

            {adminAnimal && (
              <section aria-labelledby="moderation-heading" className="mt-8">
                <h2 id="moderation-heading" className="heading-section">
                  Histórico de moderação
                </h2>
                {adminAnimal.moderacoes.length ? (
                  <ul className="mt-5 space-y-3">
                    {adminAnimal.moderacoes.map((entry) => (
                      <li key={entry.id} className="rounded-xl border border-marrom/15 bg-branco p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-bold text-marrom">
                            {entry.acao === "OCULTAR" ? "Anúncio ocultado" : entry.acao === "REEXIBIR" ? "Anúncio reexibido na vitrine" : "Anúncio removido"}
                          </p>
                          <p className="text-xs font-semibold text-preto/60">
                            {formatDate(entry.realizado_em, true)}
                          </p>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-preto/80">{entry.justificativa}</p>
                        <p className="mt-2 text-xs font-semibold text-preto/60">
                          Por {entry.administrador_nome}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-preto/70">
                    Nenhuma ação de moderação registrada para este anúncio.
                  </p>
                )}
              </section>
            )}

            <section aria-labelledby="actions-heading" className="mt-8 border-t border-marrom/15 pt-6">
              <h2 id="actions-heading" className="sr-only">
                Ações do cadastro
              </h2>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-preto/60">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} aria-hidden="true" />
                  Cadastrado em {formatDate(animal.criado_em)}
                </span>
                <span>Atualizado em {formatDate(animal.atualizado_em)}</span>
              </p>
              {canManage && (
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    to={editRoute(animal.id)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-terracota px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
                  >
                    <Pencil size={16} aria-hidden="true" />
                    Editar cadastro
                  </Link>
                  <button
                    type="button"
                    onClick={() => setRemoving(true)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-terracota/40 px-5 py-3 text-sm font-bold text-terracota transition-colors hover:bg-terracota/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    Excluir animal
                  </button>
                </div>
              )}
              {animal.status_cadastro === "REJEITADO" && (
                <p className="mt-3 text-sm text-preto/70">
                  Ao salvar as correções, o cadastro volta automaticamente para a fila de aprovação.
                </p>
              )}
            </section>
          </>
        )}
      </div>
      <ConfirmDialog
        open={removing}
        title={`Excluir ${animal?.nome ?? "animal"}?`}
        description={
          admin
            ? "O animal sairá da vitrine pública e do painel administrativo. O histórico será preservado e essa exclusão não poderá ser desfeita por aqui."
            : "O animal sairá da vitrine pública e do seu painel. O histórico será preservado e essa exclusão não poderá ser desfeita por aqui."
        }
        onCancel={() => setRemoving(false)}
        onConfirm={removeAnimal}
      />
    </section>
  );
}
