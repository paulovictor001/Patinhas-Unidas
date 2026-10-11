import SectionHeading from "../components/SectionHeading";
import { useSiteContent } from "../lib/useSiteContent";

export default function Contato() {
  const { contato, pagina } = useSiteContent();

  return (
    <section id="contato" className="scroll-mt-20 bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow={pagina.contatoEyebrow}
          title={pagina.contatoTitulo}
          description={pagina.contatoDescricao}
        />
        <div className="grid gap-4 md:grid-cols-3">
          <a
            href={contato.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-marrom/10 bg-branco p-6 shadow-sm hover:shadow-md"
          >
            <p className="text-xs font-extrabold uppercase tracking-widest text-terracota">
              Instagram (principal)
            </p>
            <p className="mt-2 font-extrabold text-preto">{contato.instagramLabel}</p>
            <p className="mt-1 text-sm text-preto/60">
              Adoção, pedidos de ajuda e denúncias.
            </p>
          </a>
          <a
            href={contato.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-marrom/10 bg-branco p-6 shadow-sm hover:shadow-md"
          >
            <p className="text-xs font-extrabold uppercase tracking-widest text-terracota">
              WhatsApp / Telefone
            </p>
            <p className="mt-2 font-extrabold text-preto">{contato.whatsappLabel}</p>
            <p className="mt-1 text-sm text-preto/60">
              Atendimento e envio de comprovantes.
            </p>
          </a>
          <div className="rounded-2xl border border-marrom/10 bg-branco p-6 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-widest text-terracota">
              Email
            </p>
            <p className="mt-2 break-all font-extrabold text-preto">{contato.email}</p>
            <p className="mt-1 text-sm text-preto/60">
              Parcerias e informações gerais.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
