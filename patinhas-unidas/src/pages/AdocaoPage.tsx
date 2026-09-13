import { Navigate, useParams } from "react-router";
import { useSiteContent } from "../lib/useSiteContent";
import AdocaoForm from "../sections/AdocaoForm";

export default function AdocaoPage() {
  const { id } = useParams();
  const { animais, loading } = useSiteContent();
  const animal = animais.find((a) => a.id === id);

  if (!animal) {
    if (loading) return null;
    return <Navigate to="/" replace />;
  }

  return <AdocaoForm animal={animal} />;
}
