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
  username: string;
  email: string;
  is_staff: boolean;
}

export interface LoginCredentials {
  /** Informe `email` ou `username`, nunca os dois. */
  email?: string;
  username?: string;
  password: string;
}

export interface RefreshResponse {
  detail: string;
}

export const auth = {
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
};
