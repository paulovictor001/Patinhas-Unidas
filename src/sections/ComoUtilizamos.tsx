import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

export default function ComoUtilizamos() {
  const { comoUtilizamos, pagina } = useSiteContent();

  return (
    <section id="transparencia" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow={pagina.transparenciaEyebrow}
          title={pagina.transparenciaTitulo}
          description={pagina.transparenciaDescricao}
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {comoUtilizamos.map((item) => (
            <li
              key={item.titulo}
              className="rounded-2xl border border-marrom/10 bg-creme p-5"
            >
              <p className="mb-1 font-extrabold text-preto">{item.titulo}</p>
              <p className="text-sm text-preto/70">{item.descricao}</p>
            </li>
          ))}
          <li className="rounded-2xl bg-laranja-claro p-5">
            <p className="mb-1 font-extrabold text-marrom">{pagina.prestacaoTitulo}</p>
            <p className="text-sm text-preto/70">{pagina.prestacaoDescricao}</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
