import { useEffect, useMemo, useState } from "react";
import { auth, type Contributor, type Paginated } from "../lib/auth";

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
      <div className="w-full">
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
          <div className="rounded-2xl border border-marrom/10 bg-branco p-5 sm:p-6">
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
            <div className="mt-5 overflow-x-auto rounded-xl border border-marrom/10">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-[#f7f2e9] text-xs font-bold text-marrom"><tr><th scope="col" className="px-5 py-3.5">Nome</th><th scope="col" className="px-5 py-3.5">E-mail</th><th scope="col" className="px-5 py-3.5">Telefone</th><th scope="col" className="px-5 py-3.5">Data de cadastro</th></tr></thead>
                <tbody className="divide-y divide-marrom/10">
                  {visiblePeople.map((person) => <tr className="text-preto/75" key={person.id}><td className="px-5 py-4 font-bold text-marrom">{person.nome}</td><td className="px-5 py-4">{person.email}</td><td className="px-5 py-4">{person.telefone || "Não informado"}</td><td className="px-5 py-4">{new Date(person.date_joined).toLocaleDateString("pt-BR")}</td></tr>)}
                </tbody>
              </table>
              {!data && !error && <p className="p-6 text-sm text-preto/65" role="status">Carregando usuários…</p>}
              {data && visiblePeople.length === 0 && <p className="p-6 text-sm text-preto/65">{query ? "Nenhum usuário encontrado nesta página." : "Ainda não há contribuintes cadastrados."}</p>}
            </div>

            {data && <nav aria-label="Paginação de usuários" className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-preto/65">Use os controles para navegar pela lista.</p>
              <div className="flex gap-2">
                <button type="button" disabled={!data.previous} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-marrom/20 px-4 py-2 text-sm font-bold text-marrom focus-visible:outline-2 focus-visible:outline-terracota disabled:opacity-40">Anterior</button>
                <button type="button" disabled={!data.next} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-terracota px-4 py-2 text-sm font-bold text-white hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota disabled:opacity-40">Próxima</button>
              </div>
            </nav>}
          </div>
        </div>
      </div>
    </section>
  );
}
