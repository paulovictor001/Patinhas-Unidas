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

export type AnimalDecision = "APROVADO" | "REJEITADO";
export type AnimalModerationAction = "OCULTAR" | "REEXIBIR" | "REMOVER";

export interface AnimalAnalysis {
  decisao: AnimalDecision;
  justificativa: string;
  analisado_em: string;
}

export interface AnimalLocation {
  bairro: string;
  cidade: string;
  uf: string;
}

export type PublicAnimalType = "CACHORRO" | "GATO";
export type PublicAnimalSex = "MACHO" | "FEMEA";

/** Animal aprovado e publicado exibido na vitrine pública. */
export interface PublicAnimal {
  id: number;
  nome: string;
  tipo: PublicAnimalType;
  sexo: PublicAnimalSex;
  idade_anos: number | null;
  idade_meses: number | null;
  descricao: string;
  localizacao: AnimalLocation;
  fotos: string[];
}

/** Detalhe público de um animal aprovado e publicado. */
export interface PublicAnimalDetail extends PublicAnimal {
  personalidade: string;
  condicoes_fisicas: string;
  doencas: string;
  vermifugado: boolean;
  castrado: boolean;
  quantidade_disponivel: number;
}

export interface PublicAnimalPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: PublicAnimal[];
}

export interface PublicAnimalFilters {
  page?: number;
  page_size?: number;
  tipo?: PublicAnimalType;
  sexo?: PublicAnimalSex;
  idade_unidade?: "anos" | "meses";
  busca?: string;
}

export interface AccountAnimal {
  id: number;
  nome: string;
  tipo: "CACHORRO" | "GATO";
  sexo: "MACHO" | "FEMEA";
  idade_anos: number | null;
  idade_meses: number | null;
  quantidade_disponivel: number;
  foto_url: string | null;
  status_cadastro: AnimalRegistrationStatus;
  status_publicacao: AnimalPublicationStatus;
}

/** Foto privada de um animal, exibida por URL pré-assinada. */
export interface AnimalPhoto {
  id: number;
  url: string;
  ordem: number;
  principal: boolean;
  criada_em: string;
}

/** Detalhe do próprio animal, com a última análise do cadastro. */
export interface AccountAnimalDetail extends AccountAnimal {
  personalidade: string;
  condicoes_fisicas: string;
  doencas: string;
  vermifugado: boolean;
  castrado: boolean;
  descricao: string;
  endereco_id: number;
  localizacao: AnimalLocation;
  criado_em: string;
  atualizado_em: string;
  analise: AnimalAnalysis | null;
  fotos: AnimalPhoto[];
}

export interface AdminAnimal extends AccountAnimal {
  responsavel_id: number;
  responsavel_nome: string;
  responsavel_perfil: "ADMINISTRADOR" | "CONTRIBUINTE";
  localizacao: AnimalLocation;
  foto_url: string | null;
  criado_em: string;
  personalidade: string;
  condicoes_fisicas: string;
  doencas: string;
  vermifugado: boolean;
  castrado: boolean;
  descricao: string;
  analise: AnimalAnalysis | null;
}

export interface ModerationEntry {
  id: number;
  animal: number;
  acao: AnimalModerationAction;
  justificativa: string;
  administrador_id: number;
  administrador_nome: string;
  realizado_em: string;
}

/** Idade por extenso usada nos cards e na página de detalhes. */
export function formatAnimalAge(animal: {
  idade_anos: number | null;
  idade_meses: number | null;
}) {
  const anos = animal.idade_anos;
  const meses = animal.idade_meses;
  if (anos === null && meses === null) return "Idade não informada";
  const partes: string[] = [];
  if (anos) partes.push(`${anos} ${anos === 1 ? "ano" : "anos"}`);
  if (meses) partes.push(`${meses} ${meses === 1 ? "mês" : "meses"}`);
  return partes.join(" e ") || "Menos de 1 mês";
}

/** Detalhe administrativo, com análise e histórico de moderação. */
export interface AdminAnimalDetail extends AdminAnimal {
  atualizado_em: string;
  moderacoes: ModerationEntry[];
}

const moderationRoutes: Record<AnimalModerationAction, string> = {
  OCULTAR: "ocultar",
  REEXIBIR: "reexibir",
  REMOVER: "remover",
};

export const animalApi = {
  publicAnimals: (filters: PublicAnimalFilters = {}, signal?: AbortSignal) =>
    api.get<PublicAnimalPage>("/animais/", { query: { ...filters }, signal }),
  publicAnimal: (id: string | number, signal?: AbortSignal) =>
    api.get<PublicAnimalDetail>(`/animais/${encodeURIComponent(String(id))}/`, { signal }),
  myAnimals: () => api.get<AccountAnimal[]>("/meus-animais/"),
  myAnimal: (id: string | number) =>
    api.get<AccountAnimalDetail>(`/meus-animais/${encodeURIComponent(String(id))}/`),
  adminAnimals: () => api.get<AdminAnimal[]>("/admin/animais/"),
  adminAnimal: (id: string | number) =>
    api.get<AdminAnimalDetail>(`/admin/animais/${encodeURIComponent(String(id))}/`),
  adminCreatedAnimals: () => api.get<AdminAnimal[]>("/admin/animais/administrativos/"),
  contributorAnimals: (id: number | string) =>
    api.get<AdminAnimal[]>(
      `/admin/contribuintes/${encodeURIComponent(String(id))}/animais/`,
    ),
  pendingAnimals: () => api.get<AdminAnimal[]>("/admin/animais/pendentes/"),
  decideAnimal: (id: string | number, decision: AnimalDecision, justificativa = "") =>
    api.post<void>(`/admin/animais/${encodeURIComponent(String(id))}/${decision === "APROVADO" ? "aprovar" : "rejeitar"}/`, { justificativa }),
  moderateAnimal: (id: string | number, action: AnimalModerationAction, justificativa: string) =>
    api.post<void>(`/admin/animais/${encodeURIComponent(String(id))}/${moderationRoutes[action]}/`, { justificativa }),
  removeAnimal: (id: string | number) => api.delete<void>(`/meus-animais/${encodeURIComponent(String(id))}/`),
  animalPhotos: (id: string | number) =>
    api.get<AnimalPhoto[]>(`/meus-animais/${encodeURIComponent(String(id))}/fotos/`),
  uploadAnimalPhoto: (
    id: string | number,
    file: File,
    options: { ordem?: number; principal?: boolean } = {},
  ) => {
    const form = new FormData();
    form.append("foto", file);
    if (options.ordem !== undefined) form.append("ordem", String(options.ordem));
    if (options.principal) form.append("principal", "true");
    return api.post<AnimalPhoto>(
      `/meus-animais/${encodeURIComponent(String(id))}/fotos/`,
      form,
    );
  },
  updateAnimalPhoto: (
    id: string | number,
    photoId: number,
    data: { principal: boolean },
  ) =>
    api.patch<AnimalPhoto>(
      `/meus-animais/${encodeURIComponent(String(id))}/fotos/${photoId}/`,
      data,
    ),
  reorderAnimalPhotos: (id: string | number, photoIds: number[]) =>
    api.put<AnimalPhoto[]>(
      `/meus-animais/${encodeURIComponent(String(id))}/fotos/ordem/`,
      { fotos: photoIds },
    ),
  deleteAnimalPhoto: (id: string | number, photoId: number) =>
    api.delete<void>(
      `/meus-animais/${encodeURIComponent(String(id))}/fotos/${photoId}/`,
    ),
};
