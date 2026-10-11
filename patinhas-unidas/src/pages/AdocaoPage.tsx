import { Navigate, useParams } from "react-router";
import { useSiteContent } from "../lib/useSiteContent";
import AdocaoForm from "../sections/AdocaoForm";
import ProcessoAdocao from "../sections/ProcessoAdocao";

export default function AdocaoPage() {
  const { id } = useParams();
  const { animais, loading } = useSiteContent();
  const animal = animais.find((a) => a.id === id);

  if (!animal) {
    if (loading) return null;
    return <Navigate to="/" replace />;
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
