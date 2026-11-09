# AGENTS.md

Guia do monorepo **Patinhas Unidas** para pessoas e agentes de código.

> ## REGRA OBRIGATÓRIA
>
> **Após QUALQUER modificação no repositório — código, configuração, estrutura de pastas, dependências, scripts ou documentação — atualize este `AGENTS.md` no mesmo commit/PR.**
>
> A atualização deve refletir o estado real do projeto (árvore de pastas, comandos, dependências, rotas, convenções e decisões). Uma alteração só é considerada concluída quando o `AGENTS.md` (e, quando aplicável, o `README.md` e o `frontend/AGENTS.md`) estiverem atualizados.

## Visão geral

Monorepo com dois projetos e a documentação do sistema de adoção:

- `frontend/` — site institucional: React 19 + Vite 8 + TypeScript + Tailwind CSS v4 + React Router. Conteúdo estático, sem CMS.
- `backend/` — API: Django 5.2 + Django REST Framework (views baseadas em `APIView`), JWT em cookie `HttpOnly` (em implementação).
- `docs/` — requisitos, regras de negócio, modelagem e decisões técnicas (documentos 01–04).

A estrutura-alvo e as decisões técnicas estão no [`docs/sistema_adocao/04_arquitetura_e_decisoes_tecnicas.md`](./docs/sistema_adocao/04_arquitetura_e_decisoes_tecnicas.md). A decisão **TEC-P14** define o layout do monorepo.

## Estrutura atual

```text
.
├── backend/
│   ├── manage.py               # DJANGO_SETTINGS_MODULE padrão: config.settings.dev
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── config/
│   │   ├── settings/           # base.py, dev.py, prod.py
│   │   ├── urls.py             # /admin/ e /api/v1/
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── common/                 # views/urls de saúde + management/commands/check_infra
│   ├── usuarios/               # esqueleto; modelos no épico 2
│   ├── animais/                # esqueleto; modelos no épico 2
│   ├── adocoes/                # esqueleto; modelos no épico 2
│   └── moderacao/              # esqueleto; modelos no épico 2
├── frontend/
│   ├── src/                    # components, pages, sections, data, lib
│   ├── public/
│   ├── scripts/                # geradores auxiliares (ex.: checklist PDF)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example            # VITE_API_URL
│   └── AGENTS.md               # instruções específicas do frontend
├── docs/
├── docker-compose.yml          # db, backend, frontend e storage (S3)
├── .env.example                # variáveis lidas pelo Docker Compose
├── .gitignore
├── .gitattributes
├── README.md
└── AGENTS.md
```

Pendências do épico de base (PUP-14, 15, 17, 18 e 19):

- PUP-14: `django-storages`, bucket privado, upload e URLs pré-assinadas.
- PUP-15: JWT em cookie `HttpOnly` com rotação/blacklist.
- PUP-17: OpenAPI com `drf-spectacular`.
- PUP-18: cliente HTTP no frontend com `credentials: include`.
- PUP-19: scripts de qualidade e README final de execução local.

Os modelos de negócio dos apps (`usuarios`, `animais`, `adocoes`, `moderacao`) entram no épico 2, não aqui.

## Ambiente Docker

`docker-compose.yml` na raiz sobe `db` (PostgreSQL 17), `backend`, `frontend` e `storage` (`pgsty/silo`, tag fixa `RELEASE.2026-10-26T00-00-00Z`, S3 em `:9000` e console em `:9001`).

```powershell
docker compose up --build -d
docker compose ps
docker compose exec backend python manage.py check_infra
docker compose logs -f backend
docker compose down             # preserva os volumes
```

- Healthchecks: `pg_isready` no `db` e `silo healthcheck ready` no `storage`; o backend espera ambos ficarem saudáveis.
- Credenciais e portas usam defaults `${VAR:-...}` no compose. O `.env` da raiz é opcional; `backend/.env` e `frontend/.env` são carregados quando existem (`env_file` com `required: false`).
- `check_infra` (app `common`) valida o PostgreSQL (`SELECT 1`) e o storage (`list_buckets`). O PostgreSQL é o banco definitivo desde a PUP-13.
- O backend usa `config.settings.dev` no compose e no `manage.py`; `wsgi.py`/`asgi.py` usam `config.settings.prod`.

## Comandos

Frontend (executar dentro de `frontend/`):

```powershell
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build
npm run lint     # oxlint
npm run preview
```

Backend (executar dentro de `backend/`):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env     # opcional; padrões já funcionam com o db do compose
python manage.py migrate
python manage.py runserver
python manage.py check
```

- O banco é sempre PostgreSQL: `POSTGRES_*` com padrão `localhost:5432` fora do Docker e `db:5432` no compose.
- `config.settings.dev` é o padrão do `manage.py`; `config.settings.prod` é usado por WSGI/ASGI e recusa o `SECRET_KEY` de desenvolvimento.
- Rotas: `/admin/`, `/api/v1/` e `/api/v1/health/` (health check em `common/views.py`).

## Convenções

- **Idioma:** código e identificadores em inglês; textos de UI, documentação e mensagens de commit em português.
- **Commits:** padrão já usado no repositório — `feat:`, `fix:`, `chore:`, `docs:`, `merge:`.
- **Segredos:** nunca versionar `.env`, `.env.*`, `.venv/`, `venv/`, `node_modules/` ou `__pycache__/`. `SECRET_KEY` vem de `DJANGO_SECRET_KEY`. No Docker, `POSTGRES_*` e `S3_*` vêm do ambiente com defaults de desenvolvimento no `docker-compose.yml`; os exemplos versionados são `.env.example` na raiz, em `backend/` e em `frontend/`.
- **Escopo:** não antecipe tarefas de outras issues (ex.: não criar modelos nos apps antes do épico 2 nem instalar `django-storages` antes da PUP-14).
- **Frontend:** detalhes de componentes, rotas, tokens de tema e conteúdo estão em [`frontend/AGENTS.md`](./frontend/AGENTS.md).

## Checklist ao finalizar uma alteração

1. Rodar as verificações do(s) projeto(s) afetado(s) (`npm run build`, `npm run lint`, `python manage.py check`).
2. Revisar `git status` e confirmar que nenhum segredo ou artefato local foi incluído.
3. Atualizar este `AGENTS.md` e, se necessário, `README.md` e `frontend/AGENTS.md`.
