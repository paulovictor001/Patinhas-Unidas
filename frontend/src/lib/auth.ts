/**
 * Operações de autenticação da API (PUP-18).
 *
 * O token nunca aparece no JavaScript: o backend grava `access` e `refresh`
 * em cookies `HttpOnly`. Basta chamar estas funções com o cliente HTTP, que
 * já envia as credenciais e o token CSRF.
 */

import { apiRequest } from "./api";

export interface AuthUser {
  id: number;
  nome: string;
  email: string;
  perfil: "CONTRIBUINTE" | "ADMINISTRADOR";
  is_staff: boolean;
  tem_endereco: boolean;
  telefone: string;
}

export interface UserProfileUpdate {
  nome?: string;
  telefone?: string;
}

export interface Address {
  id: number;
  apelido: string;
  cep: string;
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  uf: string;
  complemento: string;
}

export type AddressInput = Omit<Address, "id">;

export interface Contributor {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  date_joined: string;
}

/** Detalhe do contribuinte com o resumo dos animais cadastrados. */
export interface ContributorDetail extends Contributor {
  quantidade_animais: number;
  quantidade_animais_pendentes: number;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  nome: string;
}

export interface RefreshResponse {
  detail: string;
}

export const auth = {
  /** Cria uma conta de contribuinte e grava os cookies de autenticação. */
  register: (data: RegisterData) =>
    apiRequest<AuthUser>("/auth/register/", {
      method: "POST",
      body: data,
      skipAuthRetry: true,
    }),

  /** Autentica e grava os cookies de acesso e refresh. */
  login: (credentials: LoginCredentials) =>
    apiRequest<AuthUser>("/auth/login/", {
      method: "POST",
      body: credentials,
      skipAuthRetry: true,
    }),

  /** Renova o access token usando o cookie de refresh. */
  refresh: () =>
    apiRequest<RefreshResponse>("/auth/refresh/", {
      method: "POST",
      skipAuthRetry: true,
    }),

  /** Invalida o refresh token e remove os cookies. */
  logout: () =>
    apiRequest<void>("/auth/logout/", {
      method: "POST",
      skipAuthRetry: true,
    }),

  /** Retorna o usuário autenticado pelo cookie de acesso. */
  me: () => apiRequest<AuthUser>("/auth/me/"),
  profile: () => apiRequest<AuthUser>("/users/me/"),
  updateProfile: (data: UserProfileUpdate) =>
    apiRequest<AuthUser>("/users/me/", { method: "PATCH", body: data }),
  addresses: () => apiRequest<Address[]>("/users/me/enderecos/"),
  createAddress: (data: AddressInput) =>
    apiRequest<Address>("/users/me/enderecos/", { method: "POST", body: data }),
  updateAddress: (id: number, data: Partial<AddressInput>) =>
    apiRequest<Address>(`/users/me/enderecos/${id}/`, { method: "PATCH", body: data }),
  deleteAddress: (id: number) =>
    apiRequest<void>(`/users/me/enderecos/${id}/`, { method: "DELETE" }),
  contributors: (page = 1) =>
    apiRequest<Paginated<Contributor>>("/admin/contribuintes/", {
      query: { page },
    }),
  contributor: (id: number | string) =>
    apiRequest<ContributorDetail>(
      `/admin/contribuintes/${encodeURIComponent(String(id))}/`,
    ),
};
