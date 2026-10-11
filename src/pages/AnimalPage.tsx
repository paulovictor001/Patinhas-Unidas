import { Navigate, useParams } from "react-router";
import { useSiteContent } from "../lib/useSiteContent";
import AnimalDetalhe from "../sections/AnimalDetalhe";

export default function AnimalPage() {
  const { id } = useParams();
  const { animais, loading } = useSiteContent();
  const animal = animais.find((a) => a.id === id);

  if (!animal) {
    if (loading) return null;
    return <Navigate to="/" replace />;
  }

  return <AnimalDetalhe animal={animal} />;
}
