import { Link, useParams } from "react-router";
import AnimalFeedback from "../components/AnimalFeedback";
import { routes } from "../lib/routes";
import { useAnimalDetail } from "../lib/useAnimalDetail";
import AnimalDetalhe from "../sections/AnimalDetalhe";

export default function AnimalPage() {
  const { id } = useParams();
  const { animal, loading, notFound, error, retry } = useAnimalDetail(id);

  if (animal) {
    return <AnimalDetalhe animal={animal} />;
  }

  return (
    <section aria-label="Detalhes do animal" className="min-h-[50vh] bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link
          to={routes.animals}
          className="inline-block rounded-full border-2 border-marrom px-4 py-1.5 text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
        >
          ← Voltar para os animais
        </Link>
        <AnimalFeedback
          loading={loading}
          notFound={notFound}
          error={error}
          onRetry={retry}
        />
      </div>
    </section>
  );
}
