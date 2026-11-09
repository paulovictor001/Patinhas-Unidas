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
│   ├── common/                 # auth JWT, storage S3, validadores e comandos
│   ├── usuarios/               # rotas de autenticação; modelos no épico 2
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

Os apps `usuarios`, `animais`, `adocoes` e `moderacao` ainda não têm modelos de negócio (épico 2). O app `usuarios` já expõe as rotas de autenticação da PUP-15, e o app `common` concentra a infraestrutura reutilizável:

| Arquivo | Responsabilidade |
| --- | --- |
| `common/authentication.py` | `CookieJWTAuthentication` (lê o token do cookie) e verificação de CSRF. |
| `common/cookies.py` | Grava/remove os cookies `access`, `refresh` e `csrftoken`. |
| `common/storage.py` | Storage S3 privado, chave `animais/{animal_id}/{uuid}.{ext}` e `presigned_url()`. |
| `common/validators.py` | Validação de JPEG/PNG/WebP até 5 MB (TEC-P12). |
| `common/s3.py` | Cliente boto3 compartilhado (interno e endpoint público). |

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

- O backend só inicia depois que o PostgreSQL e o storage ficam saudáveis; ele cria o bucket (`ensure_bucket`), roda as migrations e sobe em `http://localhost:8000`.
- O frontend fica em `http://localhost:5173` e usa `VITE_API_URL` (ainda não consumida até a PUP-18).
- Console do storage: `http://localhost:9001`.
- As credenciais e portas têm valores padrão de desenvolvimento definidos no próprio compose (`${VAR:-padrão}`), então o `.env` é **opcional**: copie `.env.example` para `.env` apenas se precisar sobrescrever algo. Os serviços leem `backend/.env` e `frontend/.env` quando esses arquivos existem (`env_file` com `required: false`).
- O storage usa o **SILO** (`pgsty/silo`), fork mantido do MinIO, conforme a decisão registrada na TEC-D08 (documento 04, seção 2.1).
- `check_infra` valida o PostgreSQL (`SELECT 1`) e o bucket S3 (`head_bucket`). `storage_smoke_test` faz upload privado, leitura por URL pré-assinada e remoção de um arquivo de teste.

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
- A API responde em `/api/v1/` e o admin em `/admin/`. A documentação fica em `/api/docs/` (Swagger) e `/api/redoc/`, com o schema em `/api/schema/` (PUP-17).
- O `SECRET_KEY` é lido de `DJANGO_SECRET_KEY`. O `.env` do backend é carregado automaticamente por `python-dotenv` quando existe.
- `python manage.py check_infra` verifica o banco e o bucket S3 (via Docker: `docker compose exec backend python manage.py check_infra`).

### Autenticação (PUP-15)

| Rota | Descrição |
| --- | --- |
| `POST /api/v1/auth/login/` | Aceita `email` **ou** `username` + `password`. Grava `access` e `refresh` em cookies `HttpOnly` e devolve `csrftoken`. |
| `POST /api/v1/auth/refresh/` | Rotaciona o refresh e emite um novo access. Exige o header `X-CSRFToken`. |
| `POST /api/v1/auth/logout/` | Coloca o refresh na blacklist e remove os cookies. Exige `X-CSRFToken`. |
| `GET /api/v1/auth/me/` | Retorna o usuário autenticado pelo cookie de acesso. |

- Access de 15 minutos, refresh de 7 dias, com rotação e blacklist (`rest_framework_simplejwt.token_blacklist`).
- Cookies `HttpOnly`, `SameSite=Lax` e `Secure` quando `JWT_COOKIE_SECURE=true` (forçado em `prod.py`).
- A autenticação padrão do DRF lê apenas o cookie; o header `Authorization` não é usado.

### Armazenamento (PUP-14)

- Bucket privado com `django-storages` + `boto3`; leitura apenas por URL pré-assinada de curta duração.
- Chave no formato `animais/{animal_id}/{uuid}.{ext}` (`animal_photo_upload_to`) e validação de JPEG/PNG/WebP até 5 MB (`validate_image_file`).
- Em código, use `common.storage.presigned_url(key)` em vez de `file.url`; a expiração padrão é `S3_PRESIGN_EXPIRE=900` segundos.
- Comandos: `python manage.py ensure_bucket` (cria o bucket) e `python manage.py storage_smoke_test` (upload privado + leitura pré-assinada).
- `python manage.py test` cobre autenticação e helpers de storage; `python manage.py spectacular --file schema.yml --validate` gera e valida o OpenAPI.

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
