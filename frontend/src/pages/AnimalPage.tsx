import { Navigate, useParams } from "react-router";
import { useSiteContent } from "../lib/useSiteContent";
import AnimalDetalhe from "../sections/AnimalDetalhe";

export default function AnimalPage() {
  const { id } = useParams();
  const { animais } = useSiteContent();
  const animal = animais.find((a) => a.id === id);

  if (!animal) {
    return <Navigate to="/" replace />;
  }

  return <AnimalDetalhe animal={animal} />;
}
