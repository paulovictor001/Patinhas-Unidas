# Patinhas Unidas - Frontend

Site institucional do projeto Patinhas Unidas: React 19 + Vite 8 + TypeScript + Tailwind CSS v4 + React Router. Conteúdo estático (sem CMS).

## Comandos

```powershell
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck (tsc -b) + build de produção
npm run lint     # oxlint
npm run check    # lint + build (use antes de abrir um PR)
npm run preview
```

## Configuração

Copie `.env.example` para `.env` quando precisar sobrescrever a URL da API:

```powershell
Copy-Item .env.example .env
```

`VITE_API_URL` (sem barra no final) é a única variável do frontend. Em produção, frontend e API ficam na mesma origem: use `/api/v1`.

## Estrutura

```text
frontend/
├── public/          # arquivos estáticos (ex.: checklist de denúncia em PDF)
├── scripts/         # geradores auxiliares sem dependências
├── src/
│   ├── assets/      # imagens locais
│   ├── components/  # componentes reutilizáveis
│   ├── data/        # content.ts (fonte única de conteúdo)
│   ├── lib/         # api.ts, auth.ts, routes.ts e useSiteContent
│   ├── pages/       # páginas roteadas
│   ├── sections/    # seções de página
│   ├── App.tsx      # definição das rotas
│   └── main.tsx     # entrypoint
├── index.html
├── package.json
├── Dockerfile       # node:22-alpine; Vite dev em 0.0.0.0:5173 via docker compose
├── .dockerignore
├── .env.example     # VITE_API_URL (consumida pelo cliente HTTP desde a PUP-18)
└── vite.config.ts
```

## Cliente HTTP

`src/lib/api.ts` concentra o acesso à API: envia `credentials: "include"`, adiciona `X-CSRFToken` nas requisições de escrita, tenta renovar a sessão uma vez em `401` e normaliza erros em `ApiError`. `src/lib/auth.ts` expõe `login`, `refresh`, `logout` e `me`.

Detalhes de componentes, rotas, tokens de tema e conteúdo estão em [`AGENTS.md`](./AGENTS.md). O projeto completo (backend + docs) está documentado no [`README.md`](../README.md) da raiz.
