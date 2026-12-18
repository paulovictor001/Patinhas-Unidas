/**
 * Operações de autenticação da API (PUP-18).
 *
 * O login e o cadastro devolvem `access` e `refresh`; o par é salvo em
 * `lib/tokenStore.ts` e enviado pelo cliente HTTP como Bearer token. O backend
 * continua aceitando o fluxo por cookies `HttpOnly` para compatibilidade.
 */

import { ApiError, apiRequest } from "./api";
import {
  clearTokens,
  getRefreshToken,
  saveTokens,
  type TokenPair,
} from "./tokenStore";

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

type AuthResponse = AuthUser & TokenPair;

function startSession(response: AuthResponse): AuthUser {
  if (!response.access || !response.refresh) {
    clearTokens();
    throw new ApiError(500, "Resposta de autenticação inválida.");
  }
  const { access, refresh, ...user } = response;
  saveTokens({ access, refresh });
  return user;
}

export const auth = {
  /** Cria uma conta de contribuinte e inicia a sessão Bearer. */
  register: async (data: RegisterData) => {
    const response = await apiRequest<AuthResponse>("/auth/register/", {
      method: "POST",
      body: data,
      skipAuthRetry: true,
    });
    return startSession(response);
  },

  /** Autentica e inicia a sessão Bearer com o par de tokens. */
  login: async (credentials: LoginCredentials) => {
    const response = await apiRequest<AuthResponse>("/auth/login/", {
      method: "POST",
      body: credentials,
      skipAuthRetry: true,
    });
    return startSession(response);
  },

  /** Renova o par de tokens usando o refresh token salvo. */
  refresh: async () => {
    const refresh = getRefreshToken();
    if (!refresh) return null;
    const tokens = await apiRequest<TokenPair>("/auth/refresh/", {
      method: "POST",
      body: { refresh },
      skipAuthRetry: true,
    });
    saveTokens(tokens);
    return tokens;
  },

  /** Invalida o refresh token no servidor e limpa os tokens locais. */
  logout: async () => {
    const refresh = getRefreshToken();
    try {
      if (refresh) {
        await apiRequest<void>("/auth/logout/", {
          method: "POST",
          body: { refresh },
          skipAuthRetry: true,
        });
      }
    } finally {
      clearTokens();
    }
  },

  /** Retorna o usuário autenticado pelo Bearer token. */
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
