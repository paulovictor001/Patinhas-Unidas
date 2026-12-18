/**
 * Armazenamento local dos tokens JWT usados no fluxo Bearer.
 *
 * Com frontend e API em origens diferentes, o cookie HttpOnly não é enviado
 * entre sites; o access token vai no cabeçalho Authorization e o par de tokens
 * fica persistido no localStorage para manter a sessão entre recargas.
 */

const ACCESS_TOKEN_KEY = "patinhas:access";
const REFRESH_TOKEN_KEY = "patinhas:refresh";

export interface TokenPair {
  access: string;
  refresh: string;
}

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Sem acesso ao localStorage, a sessão não é persistida.
  }
}

export function getAccessToken() {
  return readStorage(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return readStorage(REFRESH_TOKEN_KEY);
}

export function saveTokens(tokens: TokenPair) {
  writeStorage(ACCESS_TOKEN_KEY, tokens.access);
  writeStorage(REFRESH_TOKEN_KEY, tokens.refresh);
}

export function clearTokens() {
  writeStorage(ACCESS_TOKEN_KEY, null);
  writeStorage(REFRESH_TOKEN_KEY, null);
}
