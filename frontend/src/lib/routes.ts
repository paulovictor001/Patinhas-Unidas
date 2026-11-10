/**
 * Rotas do site em um único lugar (PUP-18).
 *
 * As próximas áreas (login, conta do contribuinte e moderação) devem ser
 * adicionadas aqui e em `src/App.tsx`, mantendo as páginas em `src/pages/`.
 */
export const routes = {
  home: "/",
  animals: "/animais",
  animal: (id: string | number) => `/animal/${encodeURIComponent(String(id))}`,
  adopt: (id: string | number) =>
    `/animal/${encodeURIComponent(String(id))}/adotar`,
  donation: "/doacao",
  volunteer: "/voluntariado",
  reports: "/denuncias",
} as const;

/** Padrões usados nas definições de `<Route>` do React Router. */
export const routePatterns = {
  animal: "/animal/:id",
  adopt: "/animal/:id/adotar",
} as const;
