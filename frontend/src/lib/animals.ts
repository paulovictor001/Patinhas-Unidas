import { api } from "./api";

export type AnimalRegistrationStatus =
  | "AGUARDANDO_APROVACAO"
  | "APROVADO"
  | "REJEITADO";

export type AnimalPublicationStatus =
  | "PUBLICADO"
  | "OCULTO"
  | "REMOVIDO"
  | "ADOTADO";

export interface AccountAnimal {
  id: number;
  nome: string;
  tipo: "CACHORRO" | "GATO";
  sexo: "MACHO" | "FEMEA";
  idade_anos: number | null;
  idade_meses: number | null;
  quantidade_disponivel: number;
  status_cadastro: AnimalRegistrationStatus;
  status_publicacao: AnimalPublicationStatus;
}

export const animalApi = {
  myAnimals: () => api.get<AccountAnimal[]>("/meus-animais/"),
};
