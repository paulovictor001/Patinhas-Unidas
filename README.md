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
│   ├── usuarios/               # usuário customizado, autenticação e admin
│   ├── animais/                # animais, fotos e análises de cadastro
│   ├── adocoes/                # solicitações de adoção
│   └── moderacao/              # histórico de moderação de anúncios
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

Os apps `animais`, `adocoes` e `moderacao` concentram, respectivamente, animais/fotos/análises de cadastro, solicitações de adoção e histórico de moderação; o app `usuarios` contém o usuário customizado da PUP-20 (login por e-mail, perfis contribuinte/administrador) e as rotas de autenticação; `common` concentra a infraestrutura reutilizável:

| Arquivo | Responsabilidade |
| --- | --- |
| `common/authentication.py` | `BearerJWTAuthentication` (cabeçalho `Authorization`), `CookieJWTAuthentication` (cookie `HttpOnly`) e verificação de CSRF. |
| `common/cookies.py` | Grava/remove os cookies `access`, `refresh` e `csrftoken`. |
| `common/storage.py` | Storage S3 privado, chave `animais/{animal_id}/{uuid}.{ext}` e `presigned_url()`. |
| `common/validators.py` | Validação de JPEG/PNG/WebP até 5 MB (TEC-P12). |
| `common/s3.py` | Cliente boto3 compartilhado (interno e endpoint público). |

## Pré-requisitos

- Python 3.11+
- Node.js 22+ e npm 11+
- Docker + Docker Compose

## Início rápido (passo a passo)

### Opção 1 — ambiente completo no Docker (recomendado)

```powershell
git clone https://github.com/paulovictor001/Patinhas-Unidas.git
cd Patinhas-Unidas
docker compose up --build -d          # 1. sobe db, storage, backend e frontend
docker compose ps                     # 2. aguarde backend/db/storage como "healthy"
curl.exe http://localhost:8000/api/v1/health/
```

1. Abra `http://localhost:5173` (site) e `http://localhost:8000/api/docs/` (API).
2. Confira a infraestrutura: `docker compose exec backend python manage.py check_infra`.
3. Crie o administrador para testar o login: `docker compose exec backend python manage.py createsuperuser` (solicita e-mail e nome).
4. Encerre com `docker compose down` (os volumes são preservados).

O `.env` é opcional nesse caminho: o compose já traz valores de desenvolvimento. Copie os exemplos apenas se precisar sobrescrever algo (veja [Variáveis de ambiente](#variáveis-de-ambiente)).

### Opção 2 — backend local + Docker só para banco e storage

```powershell
docker compose up -d db storage       # 1. dependências externas
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt       # 2. dependências Python
Copy-Item .env.example .env           # 3. opcional
python manage.py ensure_bucket        # 4. cria o bucket privado
python manage.py migrate              # 5. aplica as migrations
python manage.py runserver            # 6. http://localhost:8000
```

Em outro terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env           # 7. aponta VITE_API_URL para a API local
npm run dev                           # 8. http://localhost:5173
```

### Verificações antes de abrir um PR

```powershell
# frontend/
npm run check                         # lint (oxlint) + typecheck + build

# backend/
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test
```

### Problemas comuns

| Sintoma | Causa provável | Solução |
| --- | --- | --- |
| `port is already allocated` | Porta em uso por outro processo | Ajuste `BACKEND_PORT`, `FRONTEND_PORT`, `POSTGRES_HOST_PORT` ou `S3_HOST_PORT` no `.env` da raiz. |
| Backend reinicia em loop | Banco/storage ainda não saudáveis | `docker compose logs -f backend` e aguarde os healthchecks. |
| Login retorna 401 e a sessão não permanece | `VITE_API_URL` incorreta ou tokens bloqueados no navegador | Confirme `frontend/.env` e use o cliente `src/lib/api.ts`, que salva e envia o Bearer token. |
| Erro de CORS/CSRF no navegador | Origem não listada | Ajuste `CORS_ALLOWED_ORIGINS` e `CSRF_TRUSTED_ORIGINS` no `.env` da raiz. |
| Imagem não abre | URL pública em vez de pré-assinada | Use `common.storage.presigned_url(key)`. |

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

- O backend só inicia depois que o PostgreSQL e o storage ficam saudáveis; ele cria o bucket (`ensure_bucket`), roda as migrations e sobe em `http://localhost:8000`. O healthcheck do backend consulta `GET /api/v1/health/`, e o frontend espera esse healthcheck antes de iniciar.
- O frontend fica em `http://localhost:5173` e consome `VITE_API_URL` pelo cliente HTTP em `frontend/src/lib/api.ts`.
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
- O `manage.py` usa `config.settings.dev` por padrão; `config.settings.prod` é usado por `wsgi.py`/`asgi.py` e pelo `Dockerfile` de produção (Render), exige um `DJANGO_SECRET_KEY` real e reconhece `X-Forwarded-Proto` atrás de proxy reverso (`SECURE_PROXY_SSL_HEADER`).
- A API responde em `/api/v1/` e o admin em `/admin/`. A documentação fica em `/api/docs/` (Swagger) e `/api/redoc/`, com o schema em `/api/schema/` (PUP-17).
- O `SECRET_KEY` é lido de `DJANGO_SECRET_KEY`. O `.env` do backend é carregado automaticamente por `python-dotenv` quando existe.
- `python manage.py check_infra` verifica o banco e o bucket S3 (via Docker: `docker compose exec backend python manage.py check_infra`).

### Autenticação (PUP-15)

| Rota | Descrição |
| --- | --- |
| `POST /api/v1/auth/register/` | Aceita `nome`, `email` e `password`; cria apenas perfil contribuinte, autentica imediatamente e devolve os dados do usuário com `access` e `refresh` no corpo e em cookies `HttpOnly`. |
| `POST /api/v1/auth/login/` | Aceita `email` + `password`. Devolve os dados do usuário com `access` e `refresh` no corpo, grava os mesmos tokens em cookies `HttpOnly` e devolve `csrftoken`. |
| `POST /api/v1/auth/refresh/` | Rotaciona o refresh e emite um novo access. Com `{ "refresh": "..." }` no corpo não exige CSRF e devolve o novo par `access`/`refresh`; sem corpo usa o cookie de refresh e exige `X-CSRFToken`. |
| `POST /api/v1/auth/logout/` | Coloca o refresh na blacklist e remove os cookies. Com `{ "refresh": "..." }` no corpo não exige CSRF; sem corpo usa o cookie de refresh e exige `X-CSRFToken`. |
| `GET /api/v1/auth/me/` | Retorna os dados básicos e de contato do usuário autenticado por Bearer token (`Authorization: Bearer <access>`) ou pelo cookie de acesso. |
| `GET/PATCH /api/v1/users/me/` | Consulta o perfil; permite atualizar nome e telefone. E-mail e perfil são somente leitura. |
| `GET/POST /api/v1/users/me/enderecos/` | Lista ou adiciona endereços vinculados à conta, identificados por apelido. |
| `PATCH/DELETE /api/v1/users/me/enderecos/{id}/` | Atualiza ou exclui um endereço próprio; endereços usados por animais não podem ser excluídos. |
| `GET /api/v1/admin/contribuintes/` | Lista contribuintes em páginas (`page`, `page_size`); somente administradores. |
| `GET /api/v1/admin/contribuintes/{id}/` | Detalhe do contribuinte com a contagem de animais e de cadastros pendentes; somente administradores. |
| `GET /api/v1/admin/contribuintes/{id}/animais/` | Lista os animais do contribuinte (sem os removidos), com foto principal e última análise; somente leitura. |
| `GET /api/v1/animais/` | Lista animais aprovados; a localização pública contém apenas bairro, cidade e UF. |
| `GET/POST /api/v1/meus-animais/`, `GET/PATCH/DELETE /api/v1/meus-animais/{id}/` | Lista, cadastra, atualiza ou exclui (marca `REMOVIDO`) animais próprios e associa um endereço salvo. |
| `GET/POST /api/v1/meus-animais/{id}/fotos/`, `PATCH/DELETE /api/v1/meus-animais/{id}/fotos/{foto_id}/`, `PUT /api/v1/meus-animais/{id}/fotos/ordem/` | Gerencia as fotos privadas do animal (JPEG/PNG/WebP, até 5 MB), a foto principal e a ordem de exibição. |
| `GET /api/v1/admin/animais/`, `GET /api/v1/admin/animais/administrativos/`, `GET /api/v1/admin/animais/{id}/` | Consulta administrativa de animais com origem do cadastro, foto principal e histórico; somente leitura para animais de terceiros. |
| `GET /api/v1/admin/animais/pendentes/`, `POST /api/v1/admin/animais/{id}/aprovar/`, `POST /api/v1/admin/animais/{id}/rejeitar/` | Fila de aprovação e decisão sobre cadastros pendentes de contribuintes. |
| `POST /api/v1/admin/animais/{id}/ocultar/`, `POST /api/v1/admin/animais/{id}/reexibir/`, `POST /api/v1/admin/animais/{id}/remover/` | Moderação de anúncios aprovados com justificativa obrigatória e histórico em `moderacoes_animais`. |

O frontend consulta a API ViaCEP pelo CEP para preencher logradouro, bairro, cidade e UF, permitindo completar os dados manualmente se a consulta falhar. No painel, a pessoa seleciona um endereço salvo ao cadastrar ou editar um animal. A API mantém rua, número e CEP privados; a localização pública é limitada a bairro, cidade e UF. Os endereços antigos salvos como texto no perfil são preservados pela migração como registros com apelido “Endereço cadastrado”.

- Access de 15 minutos, refresh de 7 dias, com rotação e blacklist (`rest_framework_simplejwt.token_blacklist`).
- O DRF tenta `BearerJWTAuthentication` (`Authorization: Bearer <access>`) e depois `CookieJWTAuthentication` (cookie `access`). O Bearer não exige CSRF; o fluxo por cookie exige `X-CSRFToken` em métodos de escrita e é mantido para compatibilidade de mesma origem e testes.
- Cookies `HttpOnly`, `SameSite=Lax` e `Secure` quando `JWT_COOKIE_SECURE=true` (forçado em `prod.py`). Em origens separadas (Render), o frontend usa apenas Bearer token com `credentials: "omit"`.
- O frontend pode chamar `auth.register({ nome, email, password })` em `src/lib/auth.ts`; o endpoint rejeita e-mail inválido ou duplicado e campos de privilégio administrativo.
- `common.permissions` fornece `IsAuthenticatedUser`, `HasUserProfile` (configurado por `allowed_profiles`) e `IsResourceOwnerOrAdminReadOnly` (proprietário opera; administrador lê recursos de terceiros). Configure `owner_field` na view se o campo de propriedade não se chamar `usuario`.

### Armazenamento (PUP-14)

- Bucket privado com `django-storages` + `boto3`; leitura apenas por URL pré-assinada de curta duração.
- Chave no formato `animais/{animal_id}/{uuid}.{ext}` (`animal_photo_upload_to`) e validação de JPEG/PNG/WebP até 5 MB (`validate_image_file`).
- Em código, use `common.storage.presigned_url(key)` em vez de `file.url`; a expiração padrão é `S3_PRESIGN_EXPIRE=900` segundos.
- Comandos: `python manage.py ensure_bucket` (cria o bucket) e `python manage.py storage_smoke_test` (upload privado + leitura pré-assinada).
- `python manage.py test` cobre autenticação, helpers de storage e o fluxo ponta a ponta da vitrine pública (`backend/animais/test_showcase_integration.py`); `python manage.py spectacular --file schema.yml --validate` gera e valida o OpenAPI.

## Frontend

```powershell
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck (tsc -b) + build de produção
npm run lint     # oxlint
npm run check    # lint + build (use antes de abrir um PR)
```

### Cliente HTTP (PUP-18)

`src/lib/api.ts` é o único ponto de acesso à API:

- lê a URL base de `VITE_API_URL` (padrão `http://localhost:8000/api/v1`);
- lê o access token de `src/lib/tokenStore.ts` (`localStorage`, chaves `patinhas:access` e `patinhas:refresh`) e envia `Authorization: Bearer <access>`;
- usa `credentials: "omit"`, sem depender de cookies entre origens;
- em um `401`, envia o refresh token salvo no corpo de `POST /auth/refresh/` uma vez, salva o par rotacionado e repete a requisição original;
- o logout envia o refresh token no corpo e limpa os tokens locais;
- normaliza os erros em `ApiError` (`status`, `message`, `fieldErrors`).

```ts
import { ApiError, api } from "./lib/api";
import { auth } from "./lib/auth";

const animais = await api.get<unknown[]>("/animais/", { query: { page: 1 } });
try {
  const usuario = await auth.login({ email: "tutor@example.com", password: "..." });
} catch (erro) {
  if (erro instanceof ApiError) console.log(erro.fieldErrors);
}
```

As rotas do site ficam em `src/lib/routes.ts`: `/entrar`, `/cadastro`, `/conta/perfil`, `/admin/contribuintes`, `/admin/contribuintes/:id` e os caminhos de cadastro/edição de animais. O `AuthProvider` restaura a sessão ao abrir o site quando há refresh token salvo, e `RequireAuth` protege as áreas privadas.

O formulário de animais (`/minha-conta/animais/novo` e `/minha-conta/animais/:id/editar`) envia os dados a `/meus-animais/` e a foto a `/meus-animais/{id}/fotos/`. É necessário selecionar um endereço salvo na própria conta. A vitrine carrega animais aprovados de `/animais/`; rua, número e CEP permanecem privados e somente bairro, cidade e UF aparecem na localização.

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

## Branches e deploy de testes (Render)

- `main` é a branch de integração e do produto: crie branches `feat/*` ou `fix/*`, mergeie na `main` e valide antes de liberar para testes. A `main` mantém a autenticação por cookie `HttpOnly`.
- `deploy/testes` é a branch do ambiente temporário de testes no Render. Ela é atualizada por merge da `main`, mas mantém uma divergência intencional: a implementação de Bearer token (TEC-P19) de `feat/bearer-auth`, necessária porque frontend e API ficam em origens separadas. Preserve o commit de Bearer ao mergear a `main` na `deploy/testes` e não mergeie a `deploy/testes` de volta na `main`.
- O Render hospeda dois serviços Docker separados a partir da `deploy/testes` — frontend e API, cada um com sua própria URL `onrender.com` —, sem proxy/Nginx. Configure `VITE_API_URL` no serviço do frontend apontando para a URL pública da API com `/api/v1`, além das variáveis de banco, storage, `DJANGO_*`, CORS/CSRF e JWT no serviço da API.
- Como frontend e API ficam em origens diferentes, o cliente usa Bearer token no cabeçalho `Authorization`; inclua a origem exata do frontend em `CORS_ALLOWED_ORIGINS` e `CSRF_TRUSTED_ORIGINS` (o CORS do `django-cors-headers` já permite o cabeçalho `authorization`).
- Variáveis de ambiente, segredos, banco PostgreSQL e bucket S3 ficam no painel do Render; a branch não guarda segredos.
- O banco PostgreSQL existente é usado pelo ambiente de testes; não crie um banco novo ao publicar. O backend aplica as migrations ao iniciar.

```powershell
git switch main
git pull --ff-only origin main
git switch deploy/testes
git merge main
git push origin deploy/testes
```

Para criar a branch pela primeira vez: `git switch -c deploy/testes main && git push -u origin deploy/testes`.

## Git

- Repositório único com histórico contínuo. Commits em português, seguindo o padrão já usado (`feat:`, `fix:`, `chore:`, `docs:`, `merge:`).
- Alterações entram na `main`; a `deploy/testes` recebe merges da `main` para publicar no ambiente de testes e mantém a divergência intencional do Bearer token (TEC-P19) até a validação.
- Antes de commitar, revise `git status` e confirme que nenhum segredo ou artefato local entrou no commit.

## Documentação viva

O [`AGENTS.md`](./AGENTS.md) descreve o projeto para pessoas e agentes. Ele **deve ser atualizado em toda modificação** do repositório (código, configuração, pastas, dependências ou documentação), no mesmo commit da mudança.
