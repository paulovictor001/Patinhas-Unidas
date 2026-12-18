import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { MapPin } from "lucide-react";
import { idadeTexto, type Animal } from "../data/content";
import { formatAnimalAge, type PublicAnimalDetail } from "../lib/animals";
import { routes } from "../lib/routes";
import { useSiteContent } from "../lib/useSiteContent";
import { isPublicAnimalDetail } from "../lib/useAnimalDetail";

function iniciais(nome: string): string {
  return nome.slice(0, 1).toUpperCase();
}

function DetailItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-marrom/10 p-3">
      <dt className="text-xs font-bold uppercase tracking-wide text-preto/50">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold text-preto">{children}</dd>
    </div>
  );
}

export default function AnimalDetalhe({
  animal,
}: {
  animal: Animal | PublicAnimalDetail;
}) {
  const { contato, pagina } = useSiteContent();
  const [compartilhado, setCompartilhado] = useState(false);
  const [fotoSelecionada, setFotoSelecionada] = useState(0);

  const dados = isPublicAnimalDetail(animal)
    ? {
        tipoLabel: animal.tipo === "CACHORRO" ? "Cachorro" : "Gato",
        sexoLabel: animal.sexo === "MACHO" ? "Macho" : "Fêmea",
        idadeLabel: formatAnimalAge(animal),
        descricao: animal.descricao,
        identificacao: `${animal.localizacao.bairro}, ${animal.localizacao.cidade}/${animal.localizacao.uf}`,
        personalidade: animal.personalidade.trim() || "Não informado",
        condicaoFisica: animal.condicoes_fisicas.trim() || "Não informado",
        saudeLabel: "Doenças ou cuidados",
        saude: animal.doencas.trim() || "Nenhuma informada",
        codigo: `#${animal.id}`,
        raca: null as string | null,
        localizacao: animal.localizacao,
        quantidadeDisponivel: animal.quantidade_disponivel,
        fotos: animal.fotos.map((src, index) => ({
          src,
          alt: `Foto ${index + 1} de ${animal.nome}`,
        })),
      }
    : {
        tipoLabel: animal.tipo,
        sexoLabel: animal.sexo,
        idadeLabel: idadeTexto(animal),
        descricao: animal.descricaoCurta,
        identificacao: `Código ${animal.codigo} • ${animal.raca}`,
        personalidade: animal.personalidade,
        condicaoFisica: animal.condicaoFisica,
        saudeLabel: "Saúde",
        saude: animal.saude,
        codigo: animal.codigo,
        raca: animal.raca as string | null,
        localizacao: null,
        quantidadeDisponivel: null as number | null,
        fotos: animal.foto
          ? [
              {
                src: animal.foto.src,
                alt: animal.foto.alt ?? `Foto de ${animal.nome}`,
              },
            ]
          : [],
      };

  const indiceFoto = Math.min(
    fotoSelecionada,
    Math.max(0, dados.fotos.length - 1),
  );
  const fotoAtual = dados.fotos[indiceFoto];

  async function compartilhar(): Promise<void> {
    const url = window.location.href;
    const dadosCompartilhamento = {
      title: `Adote ${animal.nome}`,
      text: `Conheça ${animal.nome} na Patinhas Unidas!`,
      url,
    };
    try {
      if (typeof navigator.share === "function") {
        await navigator.share(dadosCompartilhamento);
        return;
      }
      await navigator.clipboard.writeText(url);
      setCompartilhado(true);
      window.setTimeout(() => setCompartilhado(false), 2000);
    } catch {
      setCompartilhado(false);
    }
  }

  return (
    <section aria-label={`Detalhes de ${animal.nome}`} className="bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to={routes.animals}
          className="inline-block rounded-full border-2 border-marrom px-4 py-1.5 text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
        >
          ← Voltar para os animais
        </Link>

        <article className="mt-4 grid overflow-hidden rounded-3xl border border-marrom/10 bg-branco shadow-sm md:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col">
            {fotoAtual ? (
              <img
                src={fotoAtual.src}
                alt={fotoAtual.alt}
                className="h-72 w-full object-cover md:min-h-[28rem] md:flex-1"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-72 items-center justify-center bg-gradient-to-br from-laranja-claro via-creme to-laranja/30 md:min-h-[28rem] md:flex-1"
              >
                <span className="flex h-24 w-24 items-center justify-center rounded-full bg-terracota text-4xl font-extrabold text-white shadow">
                  {iniciais(animal.nome)}
                </span>
              </div>
            )}

            {dados.fotos.length > 1 && (
              <div
                aria-label={`Fotos de ${animal.nome}`}
                className="flex gap-2 overflow-x-auto bg-branco p-3"
              >
                {dados.fotos.map((foto, index) => (
                  <button
                    key={`${foto.src}-${index}`}
                    type="button"
                    onClick={() => setFotoSelecionada(index)}
                    aria-label={`Ver foto ${index + 1} de ${dados.fotos.length}`}
                    aria-pressed={index === indiceFoto}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      index === indiceFoto
                        ? "border-terracota"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={foto.src}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="heading-page">{animal.nome}</h1>
                <p className="mt-1 text-sm capitalize text-preto/60">
                  {dados.tipoLabel} • {dados.idadeLabel} • {dados.sexoLabel}
                </p>
                <p className="mt-1 text-sm font-bold text-preto/60">
                  {dados.identificacao}
                </p>
              </div>
              <span className="rounded-full bg-laranja/15 px-3 py-1 text-xs font-bold capitalize text-marrom">
                {dados.tipoLabel}
              </span>
            </div>

            <p className="whitespace-pre-line rounded-2xl bg-creme p-4 text-sm text-preto/70">
              {dados.descricao.trim() || "Descrição não informada."}
            </p>

            <dl className="grid gap-3 sm:grid-cols-2">
              <DetailItem label="Código único">{dados.codigo}</DetailItem>
              <DetailItem label="Espécie">{dados.tipoLabel}</DetailItem>
              <DetailItem label="Sexo">{dados.sexoLabel}</DetailItem>
              <DetailItem label="Idade">{dados.idadeLabel}</DetailItem>
              {dados.raca && (
                <DetailItem label="Raça">{dados.raca}</DetailItem>
              )}
              <DetailItem label="Personalidade">{dados.personalidade}</DetailItem>
              <DetailItem
                label={
                  dados.localizacao ? "Condições físicas" : "Condição física"
                }
              >
                {dados.condicaoFisica}
              </DetailItem>
              {dados.localizacao && (
                <DetailItem label="Localização">
                  <span className="inline-flex items-start gap-1.5">
                    <MapPin
                      size={15}
                      className="mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    {dados.localizacao.bairro}, {dados.localizacao.cidade}/
                    {dados.localizacao.uf}
                  </span>
                </DetailItem>
              )}
              {dados.quantidadeDisponivel !== null && (
                <DetailItem label="Disponíveis para adoção">
                  {dados.quantidadeDisponivel}
                </DetailItem>
              )}
              <DetailItem label={dados.saudeLabel}>{dados.saude}</DetailItem>
            </dl>

            <div className="flex flex-wrap gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  animal.castrado
                    ? "bg-green-100 text-green-800"
                    : "bg-preto/5 text-preto/60"
                }`}
              >
                {animal.castrado ? "Castrado(a)" : "Não castrado"}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  animal.vermifugado
                    ? "bg-green-100 text-green-800"
                    : "bg-preto/5 text-preto/60"
                }`}
              >
                {animal.vermifugado ? "Vermifugado(a)" : "Não vermifugado"}
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to={routes.adopt(animal.id)}
                className="flex-1 rounded-full bg-terracota px-5 py-2.5 text-center text-sm font-bold text-white shadow hover:bg-terracota-dark"
              >
                Quero adotar este animal
              </Link>
              <button
                type="button"
                onClick={() => void compartilhar()}
                className="flex-1 rounded-full border-2 border-marrom px-5 py-2 text-center text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
              >
                {compartilhado ? "Link copiado!" : "Compartilhar"}
              </button>
            </div>
            <a
              href={contato.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="block text-center text-sm font-bold text-terracota hover:underline"
            >
              Chamar no Instagram
            </a>

            <p className="text-xs text-preto/50">{pagina.adocaoNota}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
