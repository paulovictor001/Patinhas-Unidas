# Patinhas Unidas — Monorepo

Sistema de adoção de animais do projeto **Patinhas Unidas**. Este repositório único (monorepo) reúne o site institucional e a API do sistema de adoção, conforme a decisão **TEC-P14** (documento 04, seção 8).

- `frontend/` — site institucional em React + Vite + TypeScript + Tailwind CSS.
- `backend/` — API em Django REST Framework.
- `docs/` — documentação de negócio, requisitos, modelagem e decisões técnicas.

## Estrutura

```text
.
├── backend/                    # API — Django REST Framework
│   ├── manage.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── config/                 # configuração do projeto Django
│   │   ├── settings/
│   │   │   ├── base.py         # configurações comuns
│   │   │   ├── dev.py          # desenvolvimento (padrão do manage.py)
│   │   │   └── prod.py         # produção (WSGI/ASGI)
│   │   ├── urls.py             # /admin/ e /api/v1/
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── common/                 # classes reutilizáveis e check_infra
│   ├── usuarios/               # app vazio; modelos no épico 2
│   ├── animais/                # app vazio; modelos no épico 2
│   ├── adocoes/                # app vazio; modelos no épico 2
│   └── moderacao/              # app vazio; modelos no épico 2
├── frontend/                   # Site — React + Vite + TypeScript + Tailwind
│   ├── public/
│   ├── scripts/
│   ├── src/                    # components, pages, sections, data, lib
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.example
├── docs/                       # documentação de negócio e técnica
├── docker-compose.yml          # db, backend, frontend e storage (S3)
├── .env.example                # variáveis lidas pelo Docker Compose
├── .gitattributes
├── .gitignore
├── AGENTS.md
└── README.md
```

Os apps `usuarios`, `animais`, `adocoes` e `moderacao` existem apenas como esqueleto (PUP-12); os modelos entram no épico de modelagem do banco.

## Pré-requisitos

- Python 3.11+
- Node.js 22+ e npm 11+
- Docker + Docker Compose

## Ambiente completo com Docker

O `docker-compose.yml` da raiz sobe o ambiente inteiro:

| Serviço | Imagem | Porta no host |
| --- | --- | --- |
| `db` | `postgres:17-alpine` | `5432` |
| `backend` | build de `backend/` (Python 3.12) | `8000` |
| `frontend` | build de `frontend/` (Node 22) | `5173` |
| `storage` | `pgsty/silo:RELEASE.2026-10-26T00-00-00Z` | `9000` (S3) / `9001` (console) |

```powershell
docker compose up --build -d     # sobe os quatro serviços
docker compose ps                # estado e healthchecks
docker compose exec backend python manage.py check_infra
docker compose logs -f backend
docker compose down              # preserva os volumes
```

- O backend só inicia depois que o PostgreSQL e o storage ficam saudáveis; ele roda as migrations e sobe em `http://localhost:8000`.
- O frontend fica em `http://localhost:5173` e usa `VITE_API_URL` (ainda não consumida até a PUP-18).
- Console do storage: `http://localhost:9001`.
- As credenciais e portas têm valores padrão de desenvolvimento definidos no próprio compose (`${VAR:-padrão}`), então o `.env` é **opcional**: copie `.env.example` para `.env` apenas se precisar sobrescrever algo. Os serviços leem `backend/.env` e `frontend/.env` quando esses arquivos existem (`env_file` com `required: false`).
- O storage usa o **SILO** (`pgsty/silo`), fork mantido do MinIO, conforme a decisão registrada na TEC-D08 (documento 04, seção 2.1).
- `check_infra` valida a conexão com o PostgreSQL (`SELECT 1`) e com o storage (`list_buckets`). O `django-storages`, o bucket privado e as URLs pré-assinadas entram na PUP-14.

## Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env     # opcional: sobrescreve os padrões de desenvolvimento
python manage.py migrate
python manage.py runserver
python manage.py check
```

- O banco definitivo é o **PostgreSQL** (PUP-13); o fallback SQLite foi removido. Fora do Docker, o padrão é `localhost:5432` com as credenciais de `.env.example` — suba o serviço com `docker compose up -d db`.
- O `manage.py` usa `config.settings.dev` por padrão; `config.settings.prod` é usado por `wsgi.py`/`asgi.py` e exige um `DJANGO_SECRET_KEY` real.
- A API responde em `/api/v1/` (saúde em `/api/v1/` e `/api/v1/health/`). O admin continua em `/admin/`.
- O `SECRET_KEY` é lido de `DJANGO_SECRET_KEY`. O `.env` do backend é carregado automaticamente por `python-dotenv` quando existe.
- `python manage.py check_infra` verifica as conexões com o banco e o storage (rodar via Docker: `docker compose exec backend python manage.py check_infra`).

## Frontend

```powershell
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck (tsc -b) + build de produção
npm run lint     # oxlint
```

## Variáveis de ambiente

Cada componente tem seu próprio exemplo versionado; o `.env` real nunca entra no Git.

| Arquivo | Lido por | Conteúdo |
| --- | --- | --- |
| `.env` (raiz) | Docker Compose | Credenciais/portas do banco e do storage, `DJANGO_*`, CORS/CSRF e `VITE_API_URL`. |
| `backend/.env` | Django (`python-dotenv`) | Banco, storage, `SECRET_KEY`, hosts e origens permitidas. |
| `frontend/.env` | Vite | Somente valores públicos, como `VITE_API_URL`. |

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

## Segredos e variáveis de ambiente

- **Nunca** versionar `.env`, `.env.*`, `.venv/`, `venv/`, `node_modules/` ou `__pycache__/`.
- Segredos reais ficam em variáveis de ambiente; o repositório contém apenas exemplos (`.env.example`).
- Se um segredo for commitado por engano, ele deve ser rotacionado e removido do histórico do Git.

## Git

- Repositório único com histórico contínuo. Commits em português, seguindo o padrão já usado (`feat:`, `fix:`, `chore:`, `docs:`, `merge:`).
- Antes de commitar, revise `git status` e confirme que nenhum segredo ou artefato local entrou no commit.

## Documentação viva

O [`AGENTS.md`](./AGENTS.md) descreve o projeto para pessoas e agentes. Ele **deve ser atualizado em toda modificação** do repositório (código, configuração, pastas, dependências ou documentação), no mesmo commit da mudança.
