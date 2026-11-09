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
│   ├── Dockerfile              # placeholder (detalhado na PUP-11)
│   └── patinhas_unidas/        # configuração do projeto Django
│       ├── settings.py
│       ├── urls.py
│       ├── wsgi.py
│       └── asgi.py
├── frontend/                   # Site — React + Vite + TypeScript + Tailwind
│   ├── public/
│   ├── scripts/
│   ├── src/                    # components, pages, sections, data, lib
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── docs/                       # documentação de negócio e técnica
├── .gitattributes
├── .gitignore
├── AGENTS.md
└── README.md
```

### Estrutura-alvo (TEC-P14)

Itens planejados nas próximas tarefas do épico de base:

```text
.
├── backend/
│   ├── config/                 # PUP-12: renomear patinhas_unidas/ para config/
│   ├── usuarios/               # PUP-12: tabela usuarios e autenticação
│   ├── animais/                # PUP-12: animais, fotos e análises de cadastro
│   ├── adocoes/                # PUP-12: solicitações e protocolos
│   ├── moderacao/              # PUP-12: moderação de anúncios
│   └── common/                 # PUP-12: permissões, paginação e classes base
├── frontend/
│   └── src/
└── docker-compose.yml          # PUP-11: db, backend, frontend e storage (MinIO)
```

## Pré-requisitos

- Python 3.11+
- Node.js 22+ e npm 11+
- Docker + Docker Compose (necessário a partir da PUP-11)

## Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

- Por enquanto o banco de desenvolvimento é o SQLite (`db.sqlite3`, não versionado). A migração para PostgreSQL ocorre na PUP-13.
- A API será exposta em `/api/v1/` a partir da PUP-12.
- O `SECRET_KEY` é lido da variável de ambiente `DJANGO_SECRET_KEY` (com fallback apenas para desenvolvimento). Os arquivos `.env` são formalizados na PUP-16.

## Frontend

```powershell
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck (tsc -b) + build de produção
npm run lint     # oxlint
```

## Segredos e variáveis de ambiente

- **Nunca** versionar `.env`, `.env.*`, `.venv/`, `venv/`, `node_modules/`, `db.sqlite3` ou `__pycache__/`.
- Segredos reais ficam em variáveis de ambiente; o repositório contém apenas exemplos (`.env.example`).
- Se um segredo for commitado por engano, ele deve ser rotacionado e removido do histórico do Git.

## Git

- Repositório único com histórico contínuo. Commits em português, seguindo o padrão já usado (`feat:`, `fix:`, `chore:`, `docs:`, `merge:`).
- Antes de commitar, revise `git status` e confirme que nenhum segredo ou artefato local entrou no commit.

## Documentação viva

O [`AGENTS.md`](./AGENTS.md) descreve o projeto para pessoas e agentes. Ele **deve ser atualizado em toda modificação** do repositório (código, configuração, pastas, dependências ou documentação), no mesmo commit da mudança.
