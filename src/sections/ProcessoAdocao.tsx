import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

export default function ProcessoAdocao() {
  const { paginaAdocao } = useSiteContent();

  return (
    <div>
      <SectionHeading
        eyebrow={paginaAdocao.processoEyebrow}
        title={paginaAdocao.processoTitulo}
        description={paginaAdocao.processoDescricao}
      />
      <ol className="grid gap-3">
        {paginaAdocao.processoPassos.map((passo, i) => (
          <li
            key={`${i}-${passo}`}
            className="flex gap-3 rounded-2xl border border-marrom/10 bg-branco p-4 shadow-sm"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-laranja text-sm font-extrabold text-preto">
              {i + 1}
            </span>
            <p className="text-sm text-preto/80">{passo}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
