import { useEffect, useState } from "react";
import abrigoIcone from "../assets/abrigo-de-animais.png";
import clinicaIcone from "../assets/clinica-de-cuidado-de-animais-domesticos.png";
import cuidadoIcone from "../assets/cuidado-animal.png";
import fundo from "../assets/fundo-da-pagina.jfif";
import AnimalCard from "../components/AnimalCard";
import PageHero from "../components/PageHero";
import { useSiteContent } from "../lib/useSiteContent";
import {
  animalApi,
  type PublicAnimalFilters,
  type PublicAnimalPage,
} from "../lib/animals";

type EspecieFiltro = "todos" | "cachorro" | "gato";
type SexoFiltro = "todos" | "macho" | "fêmea";
type UnidadeFiltro = "todas" | "anos" | "meses";

const TAMANHO_PAGINA = 12;
const ESPERA_BUSCA_MS = 350;

const fieldLabelClass =
  "mb-1.5 block text-[11px] font-extrabold uppercase tracking-wider text-preto/50";
const selectClass =
  "w-full appearance-none rounded-xl border border-marrom/15 bg-creme/50 py-2.5 pl-4 pr-10 text-sm font-semibold text-preto transition focus:border-terracota focus:bg-branco focus:outline-none focus:ring-2 focus:ring-terracota/20";
const paginationButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-marrom/20 bg-branco px-5 py-2 text-sm font-bold text-marrom transition hover:border-terracota hover:text-terracota disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-marrom/20 disabled:hover:text-marrom";

export default function AnimaisPage() {
  const { animais, paginaAdocao, contato } = useSiteContent();
  const [imagemHeroAdocao] = useState(() => {
    const fotosDisponiveis = animais.filter((animal) => animal.foto);
    const animalSorteado = fotosDisponiveis[Math.floor(Math.random() * fotosDisponiveis.length)];

    return animalSorteado?.foto
      ? { ...animalSorteado.foto, alt: `Foto de ${animalSorteado.nome}` }
      : paginaAdocao.heroImagem;
  });
  const [especie, setEspecie] = useState<EspecieFiltro>("todos");
  const [sexo, setSexo] = useState<SexoFiltro>("todos");
  const [unidade, setUnidade] = useState<UnidadeFiltro>("todas");
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [pagina, setPagina] = useState(1);
  const [resposta, setResposta] = useState<{
    chave: string;
    pagina: PublicAnimalPage | null;
    erro: string;
  } | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBuscaAplicada(busca.trim());
    }, ESPERA_BUSCA_MS);
    return () => window.clearTimeout(timer);
  }, [busca]);

  const chaveRequisicao = [
    especie,
    sexo,
    unidade,
    buscaAplicada,
    pagina,
    tentativa,
  ].join("|");

  useEffect(() => {
    const controller = new AbortController();
    const filtros: PublicAnimalFilters = {
      page: pagina,
      page_size: TAMANHO_PAGINA,
    };
    if (especie !== "todos") {
      filtros.tipo = especie === "cachorro" ? "CACHORRO" : "GATO";
    }
    if (sexo !== "todos") {
      filtros.sexo = sexo === "macho" ? "MACHO" : "FEMEA";
    }
    if (unidade !== "todas") {
      filtros.idade_unidade = unidade;
    }
    if (buscaAplicada) {
      filtros.busca = buscaAplicada;
    }

    animalApi
      .publicAnimals(filtros, controller.signal)
      .then((paginaApi) => {
        if (controller.signal.aborted) return;
        setResposta({ chave: chaveRequisicao, pagina: paginaApi, erro: "" });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const status = typeof error === "object" && error !== null && "status" in error
          ? Number((error as { status: unknown }).status)
          : 0;
        if (status === 404 && pagina > 1) {
          setPagina(1);
          return;
        }
        setResposta({
          chave: chaveRequisicao,
          pagina: null,
          erro: "Não foi possível carregar os animais disponíveis.",
        });
      });

    return () => controller.abort();
  }, [chaveRequisicao, especie, sexo, unidade, buscaAplicada, pagina]);


  const publicLoading = resposta?.chave !== chaveRequisicao;
  const publicError = publicLoading ? "" : resposta?.erro ?? "";
  const resultado = publicLoading || publicError ? null : resposta?.pagina ?? null;
  const temFiltroAtivo =
    especie !== "todos" || sexo !== "todos" || unidade !== "todas" || busca.trim() !== "";
  const resultados = resultado?.results ?? [];
  const totalPaginas = resultado ? Math.max(1, Math.ceil(resultado.count / TAMANHO_PAGINA)) : 1;

  function limparFiltros(): void {
    setEspecie("todos");
    setSexo("todos");
    setUnidade("todas");
    setBusca("");
    setBuscaAplicada("");
    setPagina(1);
  }

  function irParaPagina(novaPagina: number): void {
    if (novaPagina < 1 || novaPagina > totalPaginas || novaPagina === pagina) return;
    setPagina(novaPagina);
    const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.requestAnimationFrame(() => {
      document.getElementById("animais-lista")?.scrollIntoView({
        behavior: reduzirMovimento ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  return (
    <div>
      <PageHero
        id="animais-titulo"
        titulo={paginaAdocao.heroTitulo}
        destaque={paginaAdocao.heroDestaque}
        descricao={paginaAdocao.heroDescricao}
        topicos={paginaAdocao.heroTopicos}
        imagem={imagemHeroAdocao}
        imagemAlt={paginaAdocao.listaTitulo}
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

      <div className="relative bg-branco">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed"
          style={{ backgroundImage: `url(${fundo})` }}
        />

        <section
          aria-labelledby="por-que-adotar-titulo"
          className="relative w-full bg-marrom py-10 sm:py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14">
              <div>
                <h2 id="por-que-adotar-titulo" className="heading-section text-white">
                  {paginaAdocao.porQueAdotarTitulo}
                </h2>
                <p className="body-copy mt-3 max-w-xl text-creme/90">{paginaAdocao.porQueAdotarDescricao}</p>
                <a
                  href="#animais-lista"
                  className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-terracota px-6 py-3 text-sm font-bold text-branco transition hover:bg-terracota/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-creme focus-visible:ring-offset-2 focus-visible:ring-offset-marrom"
                >
                  Conheça os animais disponíveis
                </a>
              </div>
              <ul className="divide-y divide-creme/25">
                {[
                  {
                    texto: "Um novo começo para o animal que encontra um lar.",
                    imagem: abrigoIcone,
                    alt: "Abrigo representando um novo lar",
                  },
                  {
                    texto: "Mais espaço para que outro resgate receba cuidado.",
                    imagem: clinicaIcone,
                    alt: "Mãos oferecendo cuidado a um animal",
                  },
                  {
                    texto: "Uma relação construída com responsabilidade e carinho.",
                    imagem: cuidadoIcone,
                    alt: "Coração com animais representando carinho",
                  },
                ].map((motivo) => (
                  <li key={motivo.texto} className="flex items-center gap-4 py-4 text-base font-semibold leading-relaxed text-creme first:pt-0 last:pb-0 sm:text-lg">
                    <img src={motivo.imagem} alt={motivo.alt} className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14" />
                    <span>{motivo.texto}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <form
            id="animais-lista"
            aria-label="Filtros de animais"
            className="mx-auto mb-6 max-w-4xl scroll-mt-24 rounded-2xl border border-marrom/10 bg-branco/95 p-4 shadow-md backdrop-blur sm:p-5"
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
                    onChange={(e) => {
                      setEspecie(e.target.value as EspecieFiltro);
                      setPagina(1);
                    }}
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
                    onChange={(e) => {
                      setSexo(e.target.value as SexoFiltro);
                      setPagina(1);
                    }}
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
                    onChange={(e) => {
                      setUnidade(e.target.value as UnidadeFiltro);
                      setPagina(1);
                    }}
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
                    onChange={(e) => {
                      setBusca(e.target.value);
                      setPagina(1);
                    }}
                    placeholder="Nome ou código"
                    className="w-full rounded-xl border border-marrom/15 bg-creme/50 py-2.5 pl-10 pr-8 text-sm font-medium text-preto placeholder:text-preto/40 focus:border-terracota focus:bg-branco focus:outline-none focus:ring-2 focus:ring-terracota/20"
                  />
                  {busca && (
                    <button
                      type="button"
                      aria-label="Limpar busca"
                      onClick={() => {
                        setBusca("");
                        setBuscaAplicada("");
                        setPagina(1);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full px-1 text-sm text-preto/40 hover:text-preto"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            </div>
          </form>

          <div aria-live="polite" className="mb-6 flex justify-center">
            {publicLoading ? (
              <span
                role="status"
                className="inline-block rounded-full border border-marrom/10 bg-branco/90 px-4 py-1.5 text-xs font-bold text-preto/60 shadow-sm"
              >
                Carregando animais…
              </span>
            ) : resultado && !publicError ? (
              <span className="inline-block rounded-full border border-marrom/10 bg-branco/90 px-4 py-1.5 text-xs font-bold text-preto/60 shadow-sm">
                {resultado.count === 0
                  ? "Nenhum animal encontrado com esses filtros."
                  : `${resultado.count} ${resultado.count === 1 ? "animal disponível" : "animais disponíveis"}`}
              </span>
            ) : null}
          </div>

          <section aria-labelledby="animais-comunidade-titulo" className="mx-auto mb-10">
            <h2 id="animais-comunidade-titulo" className="heading-section mb-6 text-center">
              {paginaAdocao.listaTitulo}
            </h2>

            {publicLoading && (
              <div
                aria-hidden="true"
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse overflow-hidden rounded-2xl border border-marrom/10 bg-branco shadow-sm"
                  >
                    <div className="h-74 w-full bg-laranja-claro" />
                    <div className="space-y-3 p-6 sm:p-8">
                      <div className="mx-auto h-5 w-2/3 rounded bg-marrom/10" />
                      <div className="mx-auto h-4 w-1/2 rounded bg-marrom/10" />
                      <div className="mx-auto h-4 w-3/4 rounded bg-marrom/10" />
                      <div className="mt-4 h-12 w-full rounded-full bg-laranja-claro" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!publicLoading && publicError && (
              <div
                role="alert"
                className="mx-auto max-w-xl rounded-2xl border border-terracota/20 bg-branco p-6 text-center shadow-sm"
              >
                <p className="text-sm font-semibold text-marrom">{publicError}</p>
                <button
                  type="button"
                  onClick={() => setTentativa((valor) => valor + 1)}
                  className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-terracota px-5 py-2 text-sm font-bold text-white transition hover:bg-terracota-dark"
                >
                  Tentar novamente
                </button>
              </div>
            )}

            {!publicLoading && !publicError && resultados.length === 0 && (
              <div className="mx-auto max-w-xl rounded-2xl border border-marrom/10 bg-branco p-6 text-center shadow-sm">
                <p className="text-sm font-semibold text-marrom">
                  {temFiltroAtivo
                    ? "Nenhum animal encontrado com esses filtros."
                    : "Ainda não há animais disponíveis para adoção."}
                </p>
                {temFiltroAtivo && (
                  <button
                    type="button"
                    onClick={limparFiltros}
                    className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-terracota px-5 py-2 text-sm font-bold text-white transition hover:bg-terracota-dark"
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            )}

            {!publicLoading && !publicError && resultados.length > 0 && (
              <>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {resultados.map((animal) => (
                    <AnimalCard key={animal.id} animal={animal} />
                  ))}
                </div>

                {totalPaginas > 1 && (
                  <nav
                    aria-label="Paginação dos animais"
                    className="mt-8 flex flex-wrap items-center justify-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => irParaPagina(pagina - 1)}
                      disabled={pagina <= 1 || !resultado?.previous}
                      className={paginationButtonClass}
                    >
                      Anterior
                    </button>
                    <span className="px-2 text-sm font-bold text-preto/70">
                      Página {pagina} de {totalPaginas}
                    </span>
                    <button
                      type="button"
                      onClick={() => irParaPagina(pagina + 1)}
                      disabled={pagina >= totalPaginas || !resultado?.next}
                      className={paginationButtonClass}
                    >
                      Próxima
                    </button>
                  </nav>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
