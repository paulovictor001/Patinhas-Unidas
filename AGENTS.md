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
│   ├── manage.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .dockerignore
│   └── patinhas_unidas/        # settings, urls, wsgi, asgi, management/
├── frontend/
│   ├── src/                    # components, pages, sections, data, lib
│   ├── public/
│   ├── scripts/                # geradores auxiliares (ex.: checklist PDF)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   ├── .dockerignore
│   └── AGENTS.md               # instruções específicas do frontend
├── docs/
├── docker-compose.yml          # db, backend, frontend e storage (S3)
├── .gitignore
├── .gitattributes
├── README.md
└── AGENTS.md
```

Planejado (não criar antecipadamente):

- PUP-12: renomear `backend/patinhas_unidas/` para `backend/config/` e criar os apps `usuarios/`, `animais/`, `adocoes/`, `moderacao/` e `common/`.
- PUP-13: tornar o PostgreSQL definitivo e remover o fallback SQLite; PUP-14: `django-storages`, bucket privado e URLs pré-assinadas; PUP-16: `.env` e CORS/CSRF.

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
- Credenciais e portas usam defaults `${VAR:-...}` no compose — nenhum `.env` é necessário nesta etapa (PUP-16).
- `check_infra` valida o PostgreSQL (`SELECT 1`) e o storage (`list_buckets`).
- O pacote `patinhas_unidas` está em `INSTALLED_APPS` **apenas** para expor o comando `check_infra`; remova essa entrada quando a PUP-12 mover o comando para `common/`.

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
python manage.py migrate
python manage.py runserver
python manage.py check
```

## Convenções

- **Idioma:** código e identificadores em inglês; textos de UI, documentação e mensagens de commit em português.
- **Commits:** padrão já usado no repositório — `feat:`, `fix:`, `chore:`, `docs:`, `merge:`.
- **Segredos:** nunca versionar `.env`, `.env.*`, `.venv/`, `venv/`, `node_modules/`, `db.sqlite3` ou `__pycache__/`. `SECRET_KEY` vem de `DJANGO_SECRET_KEY`. No Docker, `POSTGRES_*` e `S3_*` vêm do ambiente com defaults de desenvolvimento no `docker-compose.yml`.
- **Escopo:** não antecipe tarefas de outras issues (ex.: não criar os apps Django antes da PUP-12 nem o `django-storages` antes da PUP-14).
- **Frontend:** detalhes de componentes, rotas, tokens de tema e conteúdo estão em [`frontend/AGENTS.md`](./frontend/AGENTS.md).

## Checklist ao finalizar uma alteração

1. Rodar as verificações do(s) projeto(s) afetado(s) (`npm run build`, `npm run lint`, `python manage.py check`).
2. Revisar `git status` e confirmar que nenhum segredo ou artefato local foi incluído.
3. Atualizar este `AGENTS.md` e, se necessário, `README.md` e `frontend/AGENTS.md`.
