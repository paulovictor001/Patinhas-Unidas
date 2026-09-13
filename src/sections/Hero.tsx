import { Link } from "react-router";
import logo from "../assets/logo.png";
import { site } from "../data/content";

export default function Hero() {
  return (
    <section id="inicio" className="scroll-mt-20 bg-creme">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20">
        <div className="space-y-5">
          <p className="inline-block rounded-full bg-laranja/15 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-marrom">
            {site.tagline}
          </p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-preto sm:text-5xl">
            Patinhas <span className="text-terracota">Unidas</span> PP
          </h1>
          <p className="max-w-xl text-lg text-preto/70">{site.descricao}</p>
          <p className="text-sm text-preto/50">
            (Textos e números desta Etapa 1 são fictícios, para validar layout e
            experiência.)
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/#trabalhos"
              className="rounded-full border-2 border-marrom px-5 py-2.5 text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
            >
              Conheça nosso trabalho
            </Link>
            <Link
              to="/#doacao"
              className="rounded-full bg-terracota px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-terracota-dark"
            >
              Doe
            </Link>
            <Link
              to="/#adocao"
              className="rounded-full bg-laranja px-5 py-2.5 text-sm font-bold text-preto shadow hover:brightness-95"
            >
              Ver animais para adoção
            </Link>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-marrom/10 bg-branco p-6 text-center shadow-sm">
            <img
              src={logo}
              alt="Logo Patinhas Unidas PP com cachorro e gato"
              className="mx-auto h-56 w-56 rounded-2xl bg-white object-contain"
            />
            <p className="mt-4 text-sm font-bold text-marrom">
              4 animais no espaço aguardando um lar
            </p>
            <p className="text-xs text-preto/60">
              Foto e número fictícios — substitua pelos registros reais.
            </p>
            <Link
              to="/#adocao"
              className="mt-4 inline-block rounded-full bg-marrom px-5 py-2 text-sm font-bold text-creme hover:bg-marrom-dark"
            >
              Conhecer os animais
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
