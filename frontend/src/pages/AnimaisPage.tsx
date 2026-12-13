import { useEffect, useMemo, useState } from "react";
import abrigoIcone from "../assets/abrigo-de-animais.png";
import clinicaIcone from "../assets/clinica-de-cuidado-de-animais-domesticos.png";
import cuidadoIcone from "../assets/cuidado-animal.png";
import fundo from "../assets/fundo-da-pagina.jfif";
import AnimalCard from "../components/AnimalCard";
import PageHero from "../components/PageHero";
import { idadeTexto } from "../data/content";
import { useSiteContent } from "../lib/useSiteContent";
import { api } from "../lib/api";

type EspecieFiltro = "todos" | "cachorro" | "gato";
type SexoFiltro = "todos" | "macho" | "fêmea";
type UnidadeFiltro = "todas" | "anos" | "meses";

interface AnimalPublicado {
  id: number;
  nome: string;
  tipo: "CACHORRO" | "GATO";
  sexo: "MACHO" | "FEMEA";
  idade_anos: number | null;
  idade_meses: number | null;
  descricao: string;
  localizacao: { bairro: string; cidade: string; uf: string };
  fotos: string[];
}

const fieldLabelClass =
  "mb-1.5 block text-[11px] font-extrabold uppercase tracking-wider text-preto/50";
const selectClass =
  "w-full appearance-none rounded-xl border border-marrom/15 bg-creme/50 py-2.5 pl-4 pr-10 text-sm font-semibold text-preto transition focus:border-terracota focus:bg-branco focus:outline-none focus:ring-2 focus:ring-terracota/20";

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
  const [animaisPublicados, setAnimaisPublicados] = useState<AnimalPublicado[]>([]);
  const [publicLoading, setPublicLoading] = useState(true);
  const [publicError, setPublicError] = useState("");

  useEffect(() => {
    let active = true;
    api.get<AnimalPublicado[]>("/animais/").then((items) => {
      if (active) setAnimaisPublicados(items);
    }).catch(() => {
      if (active) setPublicError("Não foi possível carregar os animais cadastrados pela comunidade.");
    }).finally(() => {
      if (active) setPublicLoading(false);
    });
    return () => { active = false; };
  }, []);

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

  const publicadosFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    return animaisPublicados.filter((animal) => {
      const animalTipo = animal.tipo === "CACHORRO" ? "cachorro" : "gato";
      const animalSexo = animal.sexo === "MACHO" ? "macho" : "fêmea";
      const animalUnidade = (animal.idade_anos ?? 0) > 0 ? "anos" : "meses";
      if (especie !== "todos" && animalTipo !== especie) return false;
      if (sexo !== "todos" && animalSexo !== sexo) return false;
      if (unidade !== "todas" && animalUnidade !== unidade) return false;
      if (termo && !`${animal.nome} ${animal.id}`.toLocaleLowerCase("pt-BR").includes(termo)) return false;
      return true;
    });
  }, [animaisPublicados, especie, sexo, unidade, busca]);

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
              {filtrados.length + publicadosFiltrados.length === 0
                ? "Nenhum animal encontrado com esses filtros."
                : `${filtrados.length + publicadosFiltrados.length} ${filtrados.length + publicadosFiltrados.length === 1 ? "animal disponível" : "animais disponíveis"}`}
            </span>
          </p>

          {(publicLoading || publicError || publicadosFiltrados.length > 0) && <section aria-labelledby="animais-comunidade-titulo" className="mx-auto mb-10 max-w-4xl">
            <h2 id="animais-comunidade-titulo" className="heading-section mb-5">Animais cadastrados pela comunidade</h2>
            {publicLoading && <p role="status" className="text-sm text-preto/65">Carregando animais…</p>}
            {publicError && <p role="status" className="rounded-lg bg-laranja-claro p-4 text-sm text-marrom">{publicError}</p>}
            <div className="grid gap-6 sm:grid-cols-2">
              {publicadosFiltrados.map((animal) => {
                const idade = [animal.idade_anos ? `${animal.idade_anos} ${animal.idade_anos === 1 ? "ano" : "anos"}` : "", animal.idade_meses ? `${animal.idade_meses} ${animal.idade_meses === 1 ? "mês" : "meses"}` : ""].filter(Boolean).join(" e ") || "Idade não informada";
                const photo = animal.fotos[0];
                return <article key={animal.id} className="overflow-hidden rounded-2xl border border-marrom/10 bg-branco shadow-sm">
                  {photo ? <img src={photo} alt={`Foto de ${animal.nome}`} className="h-64 w-full object-cover" loading="lazy" /> : <div aria-hidden="true" className="flex h-64 items-center justify-center bg-laranja-claro text-5xl font-bold text-terracota">{animal.nome.slice(0, 1).toLocaleUpperCase()}</div>}
                  <div className="space-y-2 p-5">
                    <h3 className="heading-card">{animal.nome}</h3>
                    <p className="text-sm font-semibold text-preto/65">{animal.tipo === "CACHORRO" ? "Cachorro" : "Gato"} · {animal.sexo === "MACHO" ? "Macho" : "Fêmea"} · {idade}</p>
                    <p className="text-sm text-preto/75">{animal.localizacao.bairro}, {animal.localizacao.cidade}/{animal.localizacao.uf}</p>
                    <p className="line-clamp-3 text-sm leading-relaxed text-preto/70">{animal.descricao}</p>
                    <a href={contato.whatsappUrl} className="mt-3 block rounded-full bg-terracota px-4 py-3 text-center text-sm font-bold text-white hover:bg-terracota-dark">Tenho interesse em {animal.nome}</a>
                  </div>
                </article>;
              })}
            </div>
          </section>}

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
