import { useMemo, useState } from "react";
import fundo from "../assets/fundo-da-pagina.jfif";
import AnimalCard from "../components/AnimalCard";
import PageHero from "../components/PageHero";
import { idadeTexto } from "../data/content";
import { useSiteContent } from "../lib/useSiteContent";

type EspecieFiltro = "todos" | "cachorro" | "gato";
type SexoFiltro = "todos" | "macho" | "fêmea";
type UnidadeFiltro = "todas" | "anos" | "meses";

const fieldLabelClass =
  "mb-1.5 block text-[11px] font-extrabold uppercase tracking-wider text-preto/50";
const selectClass =
  "w-full appearance-none rounded-xl border border-marrom/15 bg-creme/50 py-2.5 pl-4 pr-10 text-sm font-semibold text-preto transition focus:border-terracota focus:bg-branco focus:outline-none focus:ring-2 focus:ring-terracota/20";

export default function AnimaisPage() {
  const { animais, paginaAdocao, contato } = useSiteContent();
  const [especie, setEspecie] = useState<EspecieFiltro>("todos");
  const [sexo, setSexo] = useState<SexoFiltro>("todos");
  const [unidade, setUnidade] = useState<UnidadeFiltro>("todas");
  const [busca, setBusca] = useState("");

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return animais.filter((a) => {
      if (especie !== "todos" && a.tipo !== especie) return false;
      if (sexo !== "todos" && a.sexo !== sexo) return false;
      if (unidade !== "todas" && a.idadeUnidade !== unidade) return false;
      if (termo && !`${a.nome} ${a.codigo}`.toLowerCase().includes(termo)) return false;
      return true;
    });
  }, [animais, especie, sexo, unidade, busca]);

  const temFiltroAtivo =
    especie !== "todos" || sexo !== "todos" || unidade !== "todas" || busca.trim() !== "";

  function limparFiltros(): void {
    setEspecie("todos");
    setSexo("todos");
    setUnidade("todas");
    setBusca("");
  }

  return (
    <div>
      <PageHero
        id="animais-titulo"
        selo={paginaAdocao.heroSelo}
        titulo={paginaAdocao.heroTitulo}
        destaque={paginaAdocao.heroDestaque}
        descricao={paginaAdocao.heroDescricao}
        topicos={paginaAdocao.heroTopicos}
        imagem={paginaAdocao.heroImagem}
        imagemAlt={paginaAdocao.listaTitulo}
        cartaoRotulo={paginaAdocao.heroCartaoRotulo}
        cartaoTexto={paginaAdocao.heroCartaoTexto}
        acoes={[
          {
            href: "#animais-lista",
            label: "Ver animais disponíveis",
            icone: "pata",
          },
          {
            href: contato.whatsappUrl,
            label: "Falar no WhatsApp",
            icone: "whatsapp",
            externo: true,
          },
        ]}
      />

      <div id="animais-lista" className="relative scroll-mt-24 bg-branco pt-4 sm:pt-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed"
          style={{ backgroundImage: `url(${fundo})` }}
        />

        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <section
            aria-label={paginaAdocao.porQueAdotarTitulo}
            className="mx-auto mb-8 max-w-4xl rounded-2xl border border-marrom/10 bg-branco p-6 text-center shadow-sm"
          >
            <h2 className="text-xl font-extrabold text-preto">{paginaAdocao.porQueAdotarTitulo}</h2>
            <p className="mt-2 text-sm text-preto/70">{paginaAdocao.porQueAdotarDescricao}</p>
          </section>

          <form
            aria-label="Filtros de animais"
            className="mx-auto mb-6 max-w-4xl rounded-2xl border border-marrom/10 bg-branco/95 p-4 shadow-md backdrop-blur sm:p-5"
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm font-extrabold text-preto">
                <span aria-hidden="true" className="text-base text-terracota">
                  ▾
                </span>
                Filtrar animais
              </p>
              {temFiltroAtivo && (
                <button
                  type="button"
                  onClick={limparFiltros}
                  className="rounded-full px-3 py-1 text-xs font-bold text-terracota hover:bg-terracota/10"
                >
                  Limpar filtros
                </button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className={fieldLabelClass} htmlFor="filtro-especie">
                  Espécie
                </label>
                <div className="relative">
                  <select
                    id="filtro-especie"
                    value={especie}
                    onChange={(e) => setEspecie(e.target.value as EspecieFiltro)}
                    className={selectClass}
                  >
                    <option value="todos">Todas</option>
                    <option value="cachorro">Cachorro</option>
                    <option value="gato">Gato</option>
                  </select>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-preto/40"
                  >
                    ▼
                  </span>
                </div>
              </div>

              <div>
                <label className={fieldLabelClass} htmlFor="filtro-sexo">
                  Sexo
                </label>
                <div className="relative">
                  <select
                    id="filtro-sexo"
                    value={sexo}
                    onChange={(e) => setSexo(e.target.value as SexoFiltro)}
                    className={selectClass}
                  >
                    <option value="todos">Todos</option>
                    <option value="macho">Macho</option>
                    <option value="fêmea">Fêmea</option>
                  </select>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-preto/40"
                  >
                    ▼
                  </span>
                </div>
              </div>

              <div>
                <label className={fieldLabelClass} htmlFor="filtro-unidade">
                  Idade
                </label>
                <div className="relative">
                  <select
                    id="filtro-unidade"
                    value={unidade}
                    onChange={(e) => setUnidade(e.target.value as UnidadeFiltro)}
                    className={selectClass}
                  >
                    <option value="todas">Todas</option>
                    <option value="anos">Anos</option>
                    <option value="meses">Meses</option>
                  </select>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-preto/40"
                  >
                    ▼
                  </span>
                </div>
              </div>

              <div>
                <label className={fieldLabelClass} htmlFor="filtro-busca">
                  Buscar
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-preto/40"
                  >
                    ⌕
                  </span>
                  <input
                    id="filtro-busca"
                    type="search"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Nome ou código"
                    className="w-full rounded-xl border border-marrom/15 bg-creme/50 py-2.5 pl-10 pr-8 text-sm font-medium text-preto placeholder:text-preto/40 focus:border-terracota focus:bg-branco focus:outline-none focus:ring-2 focus:ring-terracota/20"
                  />
                  {busca && (
                    <button
                      type="button"
                      aria-label="Limpar busca"
                      onClick={() => setBusca("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full px-1 text-sm text-preto/40 hover:text-preto"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            </div>
          </form>

          <p aria-live="polite" className="mb-6 text-center">
            <span className="inline-block rounded-full border border-marrom/10 bg-branco/90 px-4 py-1.5 text-xs font-bold text-preto/60 shadow-sm">
              {filtrados.length === 0
                ? "Nenhum animal encontrado com esses filtros."
                : `${filtrados.length} ${filtrados.length === 1 ? "animal disponível" : "animais disponíveis"}`}
            </span>
          </p>

          <div className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-2">
            {filtrados.map((animal) => (
              <AnimalCard key={animal.id} animal={animal} />
            ))}
          </div>

          <p className="sr-only">
            {animais.map((a) => `${a.nome} ${idadeTexto(a)}`).join(", ")}
          </p>
        </div>
      </div>
    </div>
  );
}
