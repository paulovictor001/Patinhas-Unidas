import { useEffect, useState } from "react";
import { animais, type Animal } from "../data/content";
import { ApiError } from "./api";
import { animalApi, type PublicAnimalDetail } from "./animals";

export type AnimalDetailData = Animal | PublicAnimalDetail;

export function isPublicAnimalDetail(
  animal: AnimalDetailData,
): animal is PublicAnimalDetail {
  return "localizacao" in animal;
}

interface DetailResponse {
  chave: string;
  animal: AnimalDetailData | null;
  notFound: boolean;
  error: string;
}

const noop = () => undefined;

/**
 * Resolve a ficha pública do animal.
 *
 * Animais da vitrine vêm de `GET /animais/{id}/`; os animais fictícios
 * usados apenas no destaque da Home continuam resolvidos pelo conteúdo local.
 */
export function useAnimalDetail(id: string | undefined) {
  const staticAnimal = id
    ? animais.find((animal) => animal.id === id) ?? null
    : null;
  const fetchable = Boolean(id && !staticAnimal && /^[1-9]\d*$/.test(id));
  const [resposta, setResposta] = useState<DetailResponse | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const chave = `${id ?? ""}|${tentativa}`;

  useEffect(() => {
    if (!id || !fetchable) return;
    const controller = new AbortController();
    animalApi
      .publicAnimal(id, controller.signal)
      .then((animal) => {
        if (controller.signal.aborted) return;
        setResposta({ chave, animal, notFound: false, error: "" });
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        const status = cause instanceof ApiError ? cause.status : 0;
        if (status === 404) {
          setResposta({ chave, animal: null, notFound: true, error: "" });
          return;
        }
        setResposta({
          chave,
          animal: null,
          notFound: false,
          error: "Não foi possível carregar este animal. Tente novamente.",
        });
      });
    return () => controller.abort();
  }, [chave, fetchable, id]);

  if (staticAnimal) {
    return {
      animal: staticAnimal as AnimalDetailData,
      loading: false,
      notFound: false,
      error: "",
      retry: noop,
    };
  }

  if (!id || !fetchable) {
    return {
      animal: null,
      loading: false,
      notFound: true,
      error: "",
      retry: noop,
    };
  }

  const loading = resposta?.chave !== chave;
  return {
    animal: loading ? null : resposta?.animal ?? null,
    loading,
    notFound: !loading && Boolean(resposta?.notFound),
    error: loading ? "" : resposta?.error ?? "",
    retry: () => setTentativa((valor) => valor + 1),
  };
}
