import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { routes } from "../lib/routes";

/**
 * Estados de carregamento, erro e não encontrado da ficha pública do animal.
 * Compartilhado pela página de detalhes e pelo início da adoção.
 */
export default function AnimalFeedback({
  loading,
  notFound,
  error,
  onRetry,
  loadingMessage = "Carregando informações do animal…",
  notFoundMessage = "Este animal não está disponível na vitrine. Ele pode ter sido adotado ou removido.",
  backTo = routes.animals,
  backLabel = "Ver animais disponíveis",
}: {
  loading: boolean;
  notFound: boolean;
  error: string;
  onRetry: () => void;
  loadingMessage?: string;
  notFoundMessage?: string;
  backTo?: string;
  backLabel?: string;
}) {
  if (loading) {
    return (
      <p className="py-12 text-sm text-preto/70" role="status" aria-live="polite">
        {loadingMessage}
      </p>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="mt-8 border-l-4 border-terracota bg-branco px-5 py-4"
      >
        <p className="font-semibold text-preto">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded font-bold text-terracota underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracota"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mt-8 border-y border-marrom/15 py-12">
        <h1 className="heading-section">Animal não encontrado</h1>
        <p className="body-copy mt-4 max-w-xl">{notFoundMessage}</p>
        <Link
          to={backTo}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-terracota px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
        >
          {backLabel} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return null;
}
