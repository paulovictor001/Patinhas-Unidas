import { useMemo, useState } from "react";
import fundo from "../assets/fundo.jfif";
import AnimalCard from "../components/AnimalCard";
import SectionHeading from "../components/SectionHeading";
import { idadeTexto } from "../data/content";
import { useSiteContent } from "../lib/useSiteContent";

type EspecieFiltro = "todos" | "cachorro" | "gato";
type SexoFiltro = "todos" | "macho" | "fêmea";
type UnidadeFiltro = "todas" | "anos" | "meses";

const selectClass =
  "rounded-full border border-marrom/20 bg-branco px-4 py-2 text-sm font-semibold text-preto focus:border-terracota focus:outline-none";

export default function AnimaisPage() {
  const { animais, paginaAdocao } = useSiteContent();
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

  return (
    <div className="relative bg-creme">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${fundo})` }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-creme/85" />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <SectionHeading
          eyebrow={paginaAdocao.listaEyebrow}
          title={paginaAdocao.listaTitulo}
          description={paginaAdocao.listaDescricao}
        />
        <section
          aria-label={paginaAdocao.porQueAdotarTitulo}
          className="mx-auto mb-8 max-w-4xl rounded-2xl border border-marrom/10 bg-branco p-6 text-center shadow-sm"
        >
          <h2 className="text-xl font-extrabold text-preto">{paginaAdocao.porQueAdotarTitulo}</h2>
          <p className="mt-2 text-sm text-preto/70">{paginaAdocao.porQueAdotarDescricao}</p>
        </section>

        <form
          aria-label="Filtros de animais"
          className="mx-auto mb-8 flex max-w-4xl flex-wrap items-center justify-center gap-3"
          onSubmit={(e) => e.preventDefault()}
        >
          <label className="sr-only" htmlFor="filtro-especie">
            Espécie
          </label>
          <select
            id="filtro-especie"
            value={especie}
            onChange={(e) => setEspecie(e.target.value as EspecieFiltro)}
            className={selectClass}
          >
            <option value="todos">Todas as espécies</option>
            <option value="cachorro">Cachorro</option>
            <option value="gato">Gato</option>
          </select>

          <label className="sr-only" htmlFor="filtro-sexo">
            Sexo
          </label>
          <select
            id="filtro-sexo"
            value={sexo}
            onChange={(e) => setSexo(e.target.value as SexoFiltro)}
            className={selectClass}
          >
            <option value="todos">Todos os sexos</option>
            <option value="macho">Macho</option>
            <option value="fêmea">Fêmea</option>
          </select>

          <label className="sr-only" htmlFor="filtro-unidade">
            Idade
          </label>
          <select
            id="filtro-unidade"
            value={unidade}
            onChange={(e) => setUnidade(e.target.value as UnidadeFiltro)}
            className={selectClass}
          >
            <option value="todas">Todas as idades</option>
            <option value="anos">Anos</option>
            <option value="meses">Meses</option>
          </select>

          <label className="sr-only" htmlFor="filtro-busca">
            Buscar por nome ou código
          </label>
          <input
            id="filtro-busca"
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou código"
            className="w-56 rounded-full border border-marrom/20 bg-branco px-4 py-2 text-sm text-preto placeholder:text-preto/40 focus:border-terracota focus:outline-none"
          />
        </form>

        <p aria-live="polite" className="mb-4 text-center text-sm text-preto/60">
          {filtrados.length === 0
            ? "Nenhum animal encontrado com esses filtros."
            : `${filtrados.length} ${filtrados.length === 1 ? "animal disponível" : "animais disponíveis"}`}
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
  );
}
