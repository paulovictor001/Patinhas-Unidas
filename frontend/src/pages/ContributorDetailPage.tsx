import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowRight, CalendarDays, Mail, PawPrint, Phone } from "lucide-react";
import AdminAnimalCard from "../components/AdminAnimalCard";
import { ApiError } from "../lib/api";
import { animalApi, type AdminAnimal } from "../lib/animals";
import { auth, type ContributorDetail } from "../lib/auth";
import { routes } from "../lib/routes";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

function InfoItem({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Mail;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span aria-hidden="true" className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-laranja-claro text-marrom">
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-bold uppercase tracking-wide text-marrom">{label}</dt>
        <dd className="mt-1 break-words text-sm leading-relaxed text-preto/80">{children}</dd>
      </div>
    </div>
  );
}

export default function ContributorDetailPage() {
  const { id } = useParams();
  const [contributor, setContributor] = useState<ContributorDetail | null>(null);
  const [animals, setAnimals] = useState<AdminAnimal[]>([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(!id);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    if (!id) return;
    let active = true;
    Promise.all([auth.contributor(id), animalApi.contributorAnimals(id)])
      .then(([detail, items]) => {
        if (!active) return;
        setContributor(detail);
        setAnimals(items);
      })
      .catch((cause) => {
        if (!active) return;
        setContributor(null);
        setAnimals([]);
        if (cause instanceof ApiError && cause.status === 404) {
          setNotFound(true);
        } else {
          setError("Não foi possível carregar este contribuinte. Tente novamente.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, reloadCount]);

  return (
    <section className="min-h-screen bg-creme px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-6xl">
        <Link
          to={routes.contributors}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-marrom underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marrom"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Voltar para usuários
        </Link>

        {loading && (
          <p className="py-12 text-sm text-preto/70" role="status" aria-live="polite">
            Carregando contribuinte…
          </p>
        )}

        {!loading && notFound && (
          <div className="mt-8 border-y border-marrom/15 py-12">
            <h1 className="heading-section">Contribuinte não encontrado</h1>
            <p className="body-copy mt-4 max-w-xl">
              Esta conta não existe ou não pertence a um contribuinte. Volte para a lista para consultar as pessoas cadastradas.
            </p>
            <Link
              to={routes.contributors}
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

        {!loading && !error && !notFound && contributor && (
          <>
            <header className="mt-4 flex flex-wrap items-end justify-between gap-5 border-b border-marrom/15 pb-7">
              <div>
                <p className="text-sm font-bold text-terracota">Painel administrativo</p>
                <h1 className="heading-page mt-2 break-words">{contributor.nome}</h1>
                <p className="body-copy mt-3">
                  Dados da conta de contribuinte e os animais cadastrados por ela.
                </p>
              </div>
              <p className="rounded-lg border border-marrom/15 bg-branco px-4 py-2 text-sm font-semibold text-marrom">
                {contributor.quantidade_animais}{" "}
                {contributor.quantidade_animais === 1 ? "animal cadastrado" : "animais cadastrados"}
              </p>
            </header>

            <section aria-labelledby="contributor-data-heading" className="mt-7">
              <h2 id="contributor-data-heading" className="heading-card">
                Dados da conta
              </h2>
              <dl className="mt-4 grid gap-5 rounded-xl border border-marrom/15 bg-branco p-5 sm:grid-cols-2">
                <InfoItem icon={Mail} label="E-mail">{contributor.email}</InfoItem>
                <InfoItem icon={Phone} label="Telefone">
                  {contributor.telefone || "Telefone não informado"}
                </InfoItem>
                <InfoItem icon={CalendarDays} label="Cadastro">
                  {formatDate(contributor.date_joined)}
                </InfoItem>
                <InfoItem icon={PawPrint} label="Animais aguardando aprovação">
                  {contributor.quantidade_animais_pendentes}
                </InfoItem>
              </dl>
            </section>

            <section aria-labelledby="contributor-animals-heading" className="mt-8">
              <h2 id="contributor-animals-heading" className="heading-section">
                Animais cadastrados
              </h2>
              <p className="body-copy mt-2">
                Consulte os cadastros desta pessoa sem alterá-los. Abra um card para ver detalhes, análise e moderação.
              </p>

              {animals.length === 0 ? (
                <p className="mt-5 border-y border-marrom/15 py-10 text-sm text-preto/70">
                  Este contribuinte ainda não cadastrou animais.
                </p>
              ) : (
                <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
                  {animals.map((animal) => (
                    <li key={animal.id}>
                      <AdminAnimalCard
                        animal={animal}
                        to={routes.adminAnimal(animal.id)}
                        showResponsavel={false}
                        headingLevel="h3"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </section>
  );
}
