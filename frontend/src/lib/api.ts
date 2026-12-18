/**
 * Cliente HTTP único para a API (PUP-18).
 *
 * - A URL base vem de `VITE_API_URL` (`frontend/.env`).
 * - A autenticação usa Bearer token no cabeçalho `Authorization` (TEC-P19),
 *   com `credentials: "omit"` para não depender de cookies entre origens.
 * - Quando o access token expira, o cliente envia o refresh token salvo em
 *   `POST /auth/refresh/`, guarda o novo par e repete a requisição original.
 * - Erros da API são normalizados em `ApiError` (mensagem + erros por campo),
 *   conforme o formato único do documento 04 (seção 6).
 *
 * Use `apiRequest` (ou os atalhos de `api`) nas novas áreas. A exceção é a
 * consulta pública do ViaCEP, encapsulada em `lib/viacep.ts`.
 */

import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
  type TokenPair,
} from "./tokenStore";

const DEFAULT_API_URL = "http://localhost:8000/api/v1";

/** URL base da API, sem barra no final. */
export const API_URL = (
  import.meta.env.VITE_API_URL?.trim() || DEFAULT_API_URL
).replace(/\/+$/, "");

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

export type FieldErrors = Record<string, string[]>;

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface RequestOptions {
  method?: HttpMethod;
  /** Objeto serializado como JSON ou `FormData` enviado como multipart. */
  body?: unknown;
  query?: QueryParams;
  signal?: AbortSignal;
  headers?: Record<string, string>;
  /**
   * Não tenta renovar a sessão em caso de 401. Use nas próprias rotas de
   * autenticação para evitar laço.
   */
  skipAuthRetry?: boolean;
}

/** Erro padronizado da API. `status` é 0 quando nem houve resposta. */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors;
  readonly payload: unknown;

  constructor(
    status: number,
    message: string,
    fieldErrors: FieldErrors = {},
    payload: unknown = null,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.payload = payload;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isNetworkError() {
    return this.status === 0;
  }
}

const AUTH_PATHS = ["/auth/login/", "/auth/logout/", "/auth/refresh/"];

function endpoint(path: string) {
  return path.startsWith("/") ? path : `/${path}`;
}

function buildUrl(path: string, query?: QueryParams) {
  const search = new URLSearchParams();
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        search.set(key, String(value));
      }
    }
  }
  const searchString = search.toString();
  return `${API_URL}${endpoint(path)}${searchString ? `?${searchString}` : ""}`;
}

function buildHeaders(body: unknown, extra?: Record<string, string>) {
  const headers = new Headers(extra);
  headers.set("Accept", "application/json");

  const accessToken = getAccessToken();
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  // `FormData` define o próprio Content-Type (com boundary); não sobrescreva.
  if (body !== undefined && !(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  return headers;
}

function messagesFrom(value: unknown): string[] {
  if (typeof value === "string") {
    return value.trim() ? [value.trim()] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap(messagesFrom);
  }
  return [];
}

function normalizeErrors(payload: unknown) {
  const fieldErrors: FieldErrors = {};
  let message = "";

  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    for (const [field, value] of Object.entries(payload)) {
      const messages = messagesFrom(value);
      if (!messages.length) continue;

      if (field === "detail" || field === "non_field_errors") {
        message ||= messages[0];
      } else {
        fieldErrors[field] = messages;
      }
    }
  } else {
    message = messagesFrom(payload)[0] ?? "";
  }

  return {
    message: message || "Não foi possível concluir a solicitação.",
    fieldErrors,
  };
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const method = options.method ?? "GET";
  const headers = buildHeaders(options.body, options.headers);

  const init: RequestInit = {
    method,
    headers,
    // A autenticação vai no cabeçalho Authorization; não depende de cookies.
    credentials: "omit",
    signal: options.signal,
  };

  if (options.body !== undefined) {
    init.body =
      options.body instanceof FormData
        ? options.body
        : JSON.stringify(options.body);
  }

  try {
    return await fetch(buildUrl(path, options.query), init);
  } catch {
    throw new ApiError(
      0,
      "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.",
    );
  }
}

async function readBody<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload: unknown = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    // Respostas que não são JSON (ex.: página de erro do Django em DEBUG)
    // não devem vazar HTML para a interface.
    if (!contentType.includes("application/json")) {
      throw new ApiError(
        response.status,
        `Erro inesperado (HTTP ${response.status}).`,
        {},
        payload,
      );
    }

    const { message, fieldErrors } = normalizeErrors(payload);
    throw new ApiError(response.status, message, fieldErrors, payload);
  }

  return payload as T;
}

let refreshPromise: Promise<boolean> | null = null;

/** Renova a sessão uma única vez, mesmo com requisições concorrentes. */
function renewSession(): Promise<boolean> {
  if (!refreshPromise) {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearTokens();
      return Promise.resolve(false);
    }

    refreshPromise = send("/auth/refresh/", {
      method: "POST",
      body: { refresh: refreshToken },
      skipAuthRetry: true,
    })
      .then(async (response) => {
        if (!response.ok) {
          if (response.status === 400 || response.status === 401) {
            clearTokens();
          }
          return false;
        }

        const tokens = (await response.json()) as Partial<TokenPair>;
        if (!tokens.access || !tokens.refresh) {
          clearTokens();
          return false;
        }
        saveTokens({ access: tokens.access, refresh: tokens.refresh });
        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

/**
 * Executa uma requisição à API e devolve o corpo já tipado.
 *
 * Um 401 dispara uma tentativa de refresh e, se ela funcionar, a requisição
 * original é repetida uma vez.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  let response = await send(path, options);

  const shouldRenew =
    response.status === 401 &&
    !options.skipAuthRetry &&
    !AUTH_PATHS.includes(endpoint(path));

  if (shouldRenew) {
    const renewed = await renewSession();
    if (renewed) {
      response = await send(path, options);
    }
  }

  return readBody<T>(response);
}

/** Atalhos por método HTTP. */
export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};
