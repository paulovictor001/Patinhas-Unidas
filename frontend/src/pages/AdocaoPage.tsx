import { Link, useParams } from "react-router";
import AnimalFeedback from "../components/AnimalFeedback";
import { routes } from "../lib/routes";
import { useAnimalDetail } from "../lib/useAnimalDetail";
import AdocaoForm from "../sections/AdocaoForm";
import ProcessoAdocao from "../sections/ProcessoAdocao";

export default function AdocaoPage() {
  const { id } = useParams();
  const { animal, loading, notFound, error, retry } = useAnimalDetail(id);

  if (!animal) {
    return (
      <div className="min-h-[50vh] bg-creme">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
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
            loadingMessage="Carregando informações para a adoção…"
            notFoundMessage="Este animal não está disponível para adoção. Ele pode ter sido adotado ou removido da vitrine."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-creme">
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
        <ProcessoAdocao />
      </div>
      <AdocaoForm animal={animal} />
    </div>
  );
}
