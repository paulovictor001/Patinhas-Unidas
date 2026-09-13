import SectionHeading from "../components/SectionHeading";
import filhote from "../assets/filhote.jpg";
import { contato } from "../data/content";

export default function QuemSomos() {
  return (
    <section id="quem-somos" className="scroll-mt-20 bg-branco">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Quem somos"
          title="Um pequeno grupo com um grande propósito"
          description="A Patinhas Unidas é formada por protetores que resgatam, cuidam e encaminham animais para adoção responsável."
        />
        <div className="mb-8 grid items-center gap-6 md:grid-cols-2">
          <img
            src={filhote}
            alt="Ilustração de um filhote marrom e branco"
            className="mx-auto h-64 w-64 rounded-3xl border border-marrom/10 bg-creme object-cover shadow-sm"
          />
          <div className="space-y-3 text-center md:text-left">
            <p className="text-base text-preto/70">
              Acompanhe o dia a dia dos nossos animais, resgates e campanhas no
              nosso Instagram oficial.
            </p>
            <a
              href={contato.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block rounded-full bg-terracota px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-terracota-dark"
            >
              Seguir {contato.instagramLabel}
            </a>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-marrom/10 bg-creme p-6">
            <h3 className="mb-2 font-extrabold text-preto">O que fazemos</h3>
            <p className="text-sm text-preto/70">
              Mantemos um espaço com 4 animais (dado fictício), com alimentação,
              banho e cuidados gerais, além de atender pedidos de ajuda e
              denúncias recebidos pelo Instagram.
            </p>
          </div>
          <div className="rounded-2xl border border-marrom/10 bg-creme p-6">
            <h3 className="mb-2 font-extrabold text-preto">Quem está envolvido</h3>
            <p className="text-sm text-preto/70">
              Protetores voluntários responsáveis por receber solicitações,
              analisar interessados em adoção, realizar atendimentos e buscar
              recursos para os cuidados.
            </p>
          </div>
          <div className="rounded-2xl border border-marrom/10 bg-creme p-6">
            <h3 className="mb-2 font-extrabold text-preto">Por que importa</h3>
            <p className="text-sm text-preto/70">
              Cada adoção libera espaço e recursos para ajudar o próximo animal.
              Hoje o foco é adotar os animais do espaço e levantar doações para
              castração, remédios e ração.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
