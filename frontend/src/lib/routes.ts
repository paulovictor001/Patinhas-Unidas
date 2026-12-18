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
  login: "/entrar",
  register: "/cadastro",
  profile: "/conta/perfil",
  editProfile: "/conta/perfil/editar",
  myAnimals: "/minha-conta/animais",
  editAnimal: (id: string | number) => `/minha-conta/animais/${encodeURIComponent(String(id))}/editar`,
  adminHome: "/admin",
  contributors: "/admin/contribuintes",
  adminProfile: "/admin/perfil",
  adminEditProfile: "/admin/perfil/editar",
  adminNewAnimal: "/admin/animais/novo",
  newAnimal: "/minha-conta/animais/novo",
} as const;

/** Padrões usados nas definições de `<Route>` do React Router. */
export const routePatterns = {
  animal: "/animal/:id",
  adopt: "/animal/:id/adotar",
  editAnimal: "/minha-conta/animais/:id/editar",
  adminEditAnimal: "/admin/animais/:id/editar",
} as const;
