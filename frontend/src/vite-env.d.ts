/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL base da API, sem barra final (ex.: http://localhost:8000/api/v1). */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.jfif" {
  const src: string;
  export default src;
}
