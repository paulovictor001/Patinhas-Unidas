import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { auth, type Contributor, type Paginated } from "../lib/auth";
import { routes } from "../lib/routes";

export default function ContributorsPage() {
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [data, setData] = useState<Paginated<Contributor> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    auth.contributors(page).then((result) => { if (active) setData(result); })
      .catch(() => { if (active) setError("Não foi possível carregar a lista de contribuintes."); });
    return () => { active = false; };
  }, [page]);

  const visiblePeople = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("pt-BR");
    return (data?.results ?? []).filter((person) =>
      `${person.nome} ${person.email} ${person.telefone}`.toLocaleLowerCase("pt-BR").includes(normalized),
    );
  }, [data, query]);

  return (
    <section className="min-h-screen px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-6xl">
        <header className="flex flex-wrap items-end justify-between gap-5 border-b border-marrom/15 pb-7">
          <div>
            <p className="text-sm font-bold text-terracota">Painel administrativo</p>
            <h1 className="heading-page mt-2">Usuários</h1>
            <p className="body-copy mt-2">Consulte os dados das pessoas cadastradas como contribuintes.</p>
          </div>
          <p className="rounded-lg border border-marrom/15 bg-branco px-4 py-2 text-sm font-semibold text-marrom">
            Página {page}
          </p>
        </header>

        <div className="mt-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="heading-card">Lista de usuários</h2>
              <p className="mt-1 text-sm text-preto/60">Pesquise nome, e-mail ou telefone nesta página.</p>
            </div>
            <label className="w-full sm:max-w-xs">
              <span className="sr-only">Buscar usuários nesta página</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar nesta página" className="w-full rounded-lg border border-marrom/20 bg-branco px-4 py-2.5 text-sm text-preto placeholder:text-preto/45 focus-visible:outline-2 focus-visible:outline-terracota" />
            </label>
          </div>

          {error && <p role="alert" className="mt-5 rounded-lg bg-terracota/10 p-4 text-sm text-terracota">{error}</p>}
          {!data && !error && <p className="py-8 text-sm text-preto/65" role="status">Carregando usuários…</p>}
          {data && visiblePeople.length > 0 && (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {visiblePeople.map((person) => (
                <li key={person.id} className="min-w-0">
                  <Link
                    to={routes.contributor(person.id)}
                    aria-label={`Ver detalhes de ${person.nome}`}
                    className="group flex h-full min-w-0 items-start gap-4 border-b border-marrom/15 bg-branco p-5 transition-colors hover:border-marrom/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom sm:rounded-lg sm:border"
                  >
                    <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-laranja-claro text-lg font-extrabold text-marrom">
                      {person.nome.trim().slice(0, 1).toLocaleUpperCase("pt-BR")}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1.5 text-sm">
                      <h3 className="truncate font-bold text-marrom">{person.nome}</h3>
                      <p className="break-all text-preto/75">{person.email}</p>
                      <p className="text-preto/65">{person.telefone || "Telefone não informado"}</p>
                      <p className="pt-1 text-xs text-preto/55">Cadastro em {new Date(person.date_joined).toLocaleDateString("pt-BR")}</p>
                      <span className="inline-flex items-center gap-1.5 pt-1 text-sm font-bold text-terracota underline-offset-4 group-hover:underline">
                        Ver detalhes
                        <ArrowRight size={15} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {data && visiblePeople.length === 0 && <p className="py-8 text-sm text-preto/65">{query ? "Nenhum usuário encontrado nesta página." : "Ainda não há contribuintes cadastrados."}</p>}

          {data && <nav aria-label="Paginação de usuários" className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-marrom/15 pt-5">
            <p className="text-sm text-preto/65">Use os controles para navegar pela lista.</p>
            <div className="flex gap-2">
              <button type="button" disabled={!data.previous} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-marrom/20 px-4 py-2 text-sm font-bold text-marrom focus-visible:outline-2 focus-visible:outline-terracota disabled:opacity-40">Anterior</button>
              <button type="button" disabled={!data.next} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-terracota px-4 py-2 text-sm font-bold text-white hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota disabled:opacity-40">Próxima</button>
            </div>
          </nav>}
        </div>
      </div>
    </section>
  );
}
