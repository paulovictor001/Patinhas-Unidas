import { Link } from "react-router";
import AdocaoPreview from "../sections/AdocaoPreview";
import ComoUtilizamos from "../sections/ComoUtilizamos";
import Contato from "../sections/Contato";
import Hero from "../sections/Hero";
import Objetivos from "../sections/Objetivos";
import QuemSomos from "../sections/QuemSomos";
import Trabalhos from "../sections/Trabalhos";

export default function Home() {
  return (
    <>
      <Hero />
      <QuemSomos />
      <Objetivos />
      <Trabalhos />
      <AdocaoPreview />
      <section aria-label="Chamadas para adoção e doação" className="bg-creme">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-14 sm:px-6 md:grid-cols-2">
          <div className="rounded-2xl border border-marrom/10 bg-branco p-6 text-center shadow-sm">
            <h2 className="text-xl font-extrabold text-preto">Adoção</h2>
            <p className="mt-1 text-sm text-preto/70">
              Conheça os animais disponíveis, filtre por espécie, sexo e idade.
            </p>
            <Link
              to="/animais"
              className="mt-4 inline-block rounded-full bg-laranja px-5 py-2.5 text-sm font-bold text-preto shadow hover:brightness-95"
            >
              Ver animais para adoção
            </Link>
          </div>
          <div className="rounded-2xl bg-marrom p-6 text-center text-creme shadow-sm">
            <h2 className="text-xl font-extrabold">Doação</h2>
            <p className="mt-1 text-sm text-creme/80">
              Sua ajuda mantém ração, remédios, castração e cuidados de saúde.
            </p>
            <Link
              to="/doacao"
              className="mt-4 inline-block rounded-full bg-terracota px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-terracota-dark"
            >
              Como doar
            </Link>
          </div>
        </div>
      </section>
      <ComoUtilizamos />
      <Contato />
    </>
  );
}
