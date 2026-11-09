# Patinhas Unidas — Frontend

Site institucional do projeto Patinhas Unidas: React 19 + Vite 8 + TypeScript + Tailwind CSS v4 + React Router. Conteúdo estático (sem CMS).

## Comandos

```powershell
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck (tsc -b) + build de produção
npm run lint     # oxlint
npm run preview
```

## Estrutura

```text
frontend/
├── public/          # arquivos estáticos (ex.: checklist de denúncia em PDF)
├── scripts/         # geradores auxiliares sem dependências
├── src/
│   ├── assets/      # imagens locais
│   ├── components/  # componentes reutilizáveis
│   ├── data/        # content.ts (fonte única de conteúdo)
│   ├── lib/         # hooks e helpers (useSiteContent)
│   ├── pages/       # páginas roteadas
│   ├── sections/    # seções de página
│   ├── App.tsx      # definição das rotas
│   └── main.tsx     # entrypoint
├── index.html
├── package.json
├── Dockerfile       # node:22-alpine; Vite dev em 0.0.0.0:5173 via docker compose
├── .dockerignore
├── .env.example     # VITE_API_URL (consumida a partir da PUP-18)
└── vite.config.ts
```

Detalhes de componentes, rotas, tokens de tema e conteúdo estão em [`AGENTS.md`](./AGENTS.md). O projeto completo (backend + docs) está documentado no [`README.md`](../README.md) da raiz.
