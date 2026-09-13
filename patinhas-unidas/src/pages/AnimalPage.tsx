import { Navigate, useParams } from "react-router";
import { animais } from "../data/content";
import AnimalDetalhe from "../sections/AnimalDetalhe";

export default function AnimalPage() {
  const { id } = useParams();
  const animal = animais.find((a) => a.id === id);

  if (!animal) {
    return <Navigate to="/" replace />;
  }

  return <AnimalDetalhe animal={animal} />;
}
