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
  myAnimal: (id: string | number) =>
    `/minha-conta/animais/${encodeURIComponent(String(id))}`,
  editAnimal: (id: string | number) => `/minha-conta/animais/${encodeURIComponent(String(id))}/editar`,
  adminAnimal: (id: string | number) => `/admin/animais/${encodeURIComponent(String(id))}`,
  adminEditAnimal: (id: string | number) => `/admin/animais/${encodeURIComponent(String(id))}/editar`,
  adminHome: "/admin",
  contributors: "/admin/contribuintes",
  contributor: (id: string | number) =>
    `/admin/contribuintes/${encodeURIComponent(String(id))}`,
  adminAnimals: "/admin/animais",
  adminCreatedAnimals: "/admin/animais/administrativos",
  adminApprovals: "/admin/aprovacoes",
  adminModeration: "/admin/moderacao",
  adminProfile: "/admin/perfil",
  adminEditProfile: "/admin/perfil/editar",
  adminNewAnimal: "/admin/animais/novo",
  newAnimal: "/minha-conta/animais/novo",
} as const;

/** Padrões usados nas definições de `<Route>` do React Router. */
export const routePatterns = {
  animal: "/animal/:id",
  adopt: "/animal/:id/adotar",
  myAnimal: "/minha-conta/animais/:id",
  editAnimal: "/minha-conta/animais/:id/editar",
  adminAnimal: "/admin/animais/:id",
  adminEditAnimal: "/admin/animais/:id/editar",
  adminContributor: "/admin/contribuintes/:id",
} as const;
