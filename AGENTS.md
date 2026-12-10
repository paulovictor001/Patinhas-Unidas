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
- `backend/` — API: Django 5.2 + Django REST Framework (views baseadas em `APIView`), JWT em cookie `HttpOnly` (PUP-15), storage S3 privado (PUP-14) e OpenAPI (PUP-17).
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
│   ├── common/                 # auth JWT, storage S3, validadores e comandos
│   ├── usuarios/               # rotas de autenticação; modelos no épico 2
│   ├── animais/                # esqueleto; modelos no épico 2
│   ├── adocoes/                # esqueleto; modelos no épico 2
│   └── moderacao/              # esqueleto; modelos no épico 2
├── frontend/
│   ├── src/                    # components, pages, sections, data, lib (API/auth/rotas)
│   ├── public/
│   ├── scripts/                # geradores auxiliares (ex.: checklist PDF)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example            # VITE_API_URL
│   └── AGENTS.md               # instruções específicas do frontend
├── .agents/
│   └── skills/
│       └── frontend-design/    # skill local para design de interfaces
│           ├── SKILL.md
│           └── LICENSE.txt
├── docs/
├── docker-compose.yml          # db, backend, frontend e storage (S3)
├── .env.example                # variáveis lidas pelo Docker Compose
├── .gitignore
├── .gitattributes
├── README.md
└── AGENTS.md
```

Épico de base **concluído** (PUP-12 a PUP-19):

- PUP-12, PUP-13 e PUP-16: monorepo, Django/PostgreSQL e ambiente Docker.
- PUP-15: JWT em cookie `HttpOnly` com rotação/blacklist e CSRF.
- PUP-14: `django-storages`, bucket privado, chave de upload e URLs pré-assinadas.
- PUP-17: OpenAPI com `drf-spectacular` em `/api/schema/`, `/api/docs/` e `/api/redoc/`.
- PUP-18: cliente HTTP do frontend (`src/lib/api.ts` e `src/lib/auth.ts`) com `credentials: "include"`, `VITE_API_URL`, CSRF, refresh automático e rotas centralizadas em `src/lib/routes.ts`.
- PUP-19: `npm run check`, healthcheck do backend no compose e passo a passo de execução no `README.md`.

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

- Healthchecks: `pg_isready` no `db`, `silo healthcheck ready` no `storage` e `GET /api/v1/health/` no `backend`; o backend espera banco e storage, e o frontend espera o backend ficar saudável.
- Credenciais e portas usam defaults `${VAR:-...}` no compose. O `.env` da raiz é opcional; `backend/.env` e `frontend/.env` são carregados quando existem (`env_file` com `required: false`).
- O comando do backend executa `ensure_bucket` (cria o bucket se faltar), `migrate` e depois sobe o `runserver`.
- `check_infra` (app `common`) valida o PostgreSQL (`SELECT 1`) e o bucket S3 (`head_bucket`). O PostgreSQL é o banco definitivo desde a PUP-13.
- `storage_smoke_test` grava um arquivo privado, confirma que o acesso direto é negado, lê por URL pré-assinada e remove o arquivo.
- No Docker, o backend acessa o storage por `storage:9000`, mas assina as URLs para o navegador com `S3_PUBLIC_ENDPOINT_URL` (padrão `http://localhost:9000`).
- O backend usa `config.settings.dev` no compose e no `manage.py`; `wsgi.py`/`asgi.py` usam `config.settings.prod`.

## Comandos

Frontend (executar dentro de `frontend/`):

```powershell
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build
npm run lint     # oxlint
npm run check    # lint + build (qualidade antes do PR)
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
- Rotas de infraestrutura: `/admin/`, `/api/v1/`, `/api/v1/health/`, `/api/schema/`, `/api/docs/` e `/api/redoc/`.
- Rotas de autenticação: `POST /api/v1/auth/login/`, `POST /api/v1/auth/refresh/`, `POST /api/v1/auth/logout/` e `GET /api/v1/auth/me/`.
- Comandos do backend: `python manage.py ensure_bucket`, `python manage.py check_infra`, `python manage.py storage_smoke_test`, `python manage.py test` e `python manage.py spectacular --file schema.yml --validate`.

## Frontend e API (PUP-18)

- **Cliente único:** use `src/lib/api.ts` (`apiRequest` ou `api.get/post/put/patch/delete`). Ele lê `VITE_API_URL`, envia `credentials: "include"`, adiciona `X-CSRFToken` em métodos de escrita, tenta `POST /auth/refresh/` uma vez em `401` e normaliza erros em `ApiError` (`status`, `message`, `fieldErrors`). Não chame `fetch` diretamente.
- **Autenticação:** `src/lib/auth.ts` expõe `auth.login`, `auth.refresh`, `auth.logout` e `auth.me` com os tipos de `AuthUser`.
- **Rotas:** `src/lib/routes.ts` centraliza os caminhos atuais; novas áreas devem ser adicionadas ali e em `src/App.tsx`.
- **Env:** `VITE_API_URL` (sem barra final) é a única variável do frontend; em produção use `/api/v1` porque frontend e API ficam na mesma origem.

## Convenção visual do frontend

- A skill local [`frontend-design`](./.agents/skills/frontend-design/SKILL.md) orienta a criação de interfaces novas e redesenhos relevantes. Antes da implementação, defina uma direção visual breve e específica para o conteúdo; depois critique-a em relação ao briefing.
- Ao aplicar a skill neste projeto, preserve a identidade e as regras já documentadas em `frontend/AGENTS.md` e `frontend/src/index.css` (tokens, tipografia compartilhada, cores funcionais, carrossel da Home com slides de imagem ou apresentação conforme o conteúdo e ausência de selos decorativos). A skill complementa essas regras e não autoriza criar um sistema visual paralelo.
- Considere responsividade, foco visível, contraste e preferência por movimento reduzido durante a implementação. Use referências visuais ASCII simples quando ajudarem a comparar alternativas de layout.
- A tipografia de títulos e textos usa as classes compartilhadas `heading-page`, `heading-section`, `heading-card`, `body-copy` e `body-card` definidas em `frontend/src/index.css`, com a página de doação como referência visual. `heading-section` usa marrom e tamanho fluido de 32 px a 45 px; `heading-card` também usa marrom. Nas seções, use marrom nos detalhes e terracota nos acentos e ações.
- Preserve cores inversas em fundos escuros e cores funcionais em avisos e ações. O carrossel da Home aceita slides de imagem e slides com texto de apresentação e chamada, sem alterar a altura de 700 px.
- O cabeçalho apresenta somente a imagem da logo em `75 × 75 px`, sem texto ao lado nem moldura circular; mantenha `object-contain` e destaque visual em desktop e no menu móvel.
- A Home segue a sequência: carrossel (700 px), seção de três chamadas com GIFs para adoção, doação e voluntariado, Quem somos, Como atuamos, Objetivos, Adoção em destaque, uso das doações e Contato, antes do rodapé global. Preserve conteúdo e destinos dos links; use composições editoriais com imagens em destaque, textos alinhados à esquerda quando apropriado e uma única entrada visual discreta para a página.
- Na Home, use fundos `marrom` ou `terracota` apenas em algumas seções e mantenha `branco` ou `creme` nas demais para equilibrar a página. Use cartões claros com texto escuro e cores inversas em títulos e descrições sobre fundos escuros.
- `AnimalSymbolsBackground` adiciona pegadas pequenas, variadas e espaçadas ao fundo de algumas seções; o SVG é decorativo e invisível para tecnologias assistivas.
- Os itens exibidos em “Como atuamos” vêm da lista `trabalhos` em `frontend/src/data/content.ts`; ajuste a lista nessa fonte sem duplicar conteúdo no componente.
- Na Home, `RevealOnScroll` revela uma vez cada seção Quem somos, Como atuamos, Objetivos, Adoção, Uso das doações e Contato com opacidade e deslocamento discreto via `IntersectionObserver`, após espera de 1 s; carrossel e rodapé não recebem essa animação. O conteúdo permanece visível com `prefers-reduced-motion` ou sem suporte à API. Mantenha foco visível e não adicione movimento contínuo, dependências, cores ou selos decorativos.

## Autenticação e storage

- **JWT:** `djangorestframework-simplejwt` com access de 15 min, refresh de 7 dias, `ROTATE_REFRESH_TOKENS` e `BLACKLIST_AFTER_ROTATION`. O app `rest_framework_simplejwt.token_blacklist` exige migrations.
- **Cookies:** `access` (path `/api/v1/`), `refresh` (path `/api/v1/auth/`) e `csrftoken`. Todos são `HttpOnly`, exceto o CSRF; `Secure` é forçado em produção e `SameSite=Lax`.
- **CSRF:** `CookieJWTAuthentication` usa `enforce_csrf` em métodos de escrita autenticados; `refresh` e `logout` também exigem `X-CSRFToken`. O login é isento (ainda não há cookie).
- **Permissões:** o padrão do DRF é `IsAuthenticated`; rotas públicas precisam declarar `AllowAny` (ou `permission_classes = []`).
- **Storage:** `common.storage.PrivateMediaStorage` (bucket privado, sem URL pública). Use `presigned_url(key)` para leitura, `animal_photo_upload_to` para a chave `animais/{animal_id}/{uuid}.{ext}` e `validate_image_file` para JPEG/PNG/WebP até 5 MB.
- **Storage no Docker:** o endpoint interno é `storage:9000`; `S3_PUBLIC_ENDPOINT_URL` (`http://localhost:9000`) é usado para assinar URLs que o navegador consegue abrir.
- **OpenAPI:** `drf-spectacular` gera o schema das rotas; novas views baseadas em `APIView` devem usar `@extend_schema` (request, responses e tags).

## Convenções

- **Idioma:** código e identificadores em inglês; textos de UI, documentação e mensagens de commit em português.
- **Commits:** padrão já usado no repositório — `feat:`, `fix:`, `chore:`, `docs:`, `merge:`.
- **Segredos:** nunca versionar `.env`, `.env.*`, `.venv/`, `venv/`, `node_modules/` ou `__pycache__/`. `SECRET_KEY` vem de `DJANGO_SECRET_KEY`. No Docker, `POSTGRES_*` e `S3_*` vêm do ambiente com defaults de desenvolvimento no `docker-compose.yml`; os exemplos versionados são `.env.example` na raiz, em `backend/` e em `frontend/`.
- **Escopo:** não antecipe tarefas de outras issues (ex.: não criar modelos nos apps antes do épico 2).
- **Frontend:** detalhes de componentes, rotas, tokens de tema e conteúdo estão em [`frontend/AGENTS.md`](./frontend/AGENTS.md).
- **Hero da Home:** o carrossel de imagens tem altura fixa de 700px em todos os tamanhos de tela.
- O H1 do slide de apresentação do hero da Home usa tamanho responsivo de até 60px; mantenha somente os slides cadastrados em `paginaInicial.heroSlides`.
- O H1 e o trecho em destaque do `PageHero` usam marrom nas páginas de adoção, doação e voluntariado.
- Em telas móveis e tablets, os heroes de conteúdo apresentam H1, imagem, descrição e ações nessa ordem; em desktop, texto e imagem ficam em colunas. Isso vale para `PageHero` e para o hero próprio de denúncias.
- No slide de apresentação da Home, a ilustração de fundo permanece decorativa e a imagem sobreposta dos animais entra no fluxo móvel entre o H1 e a descrição, em área quadrada de até 24 rem para dar destaque; no desktop, fica ao lado do texto. A altura do carrossel permanece 700 px.
- Os heroes de doação, voluntariado e denúncias usam fotos locais diferentes (`img-ficticia-2.jfif`, `img-ficticia-3.jpg` e `pet1.jpeg`) com texto alternativo descritivo.
- **Selos:** páginas e blocos de conteúdo não exibem selos decorativos.
- **Imagens do conteúdo:** variáveis de imagem usadas em `frontend/src/data/content.ts` precisam ser importadas de `frontend/src/assets`.
- Os cards de “Objetivos” usam três ícones locais, configurados no campo `imagemIcone` da lista `objetivos` em `frontend/src/data/content.ts`.
- Os cinco itens de “Como atuamos” usam imagens locais importadas em `frontend/src/data/content.ts`; reutilize esses arquivos ou importe novos de `frontend/src/assets` ao editar a lista.
- A Home apresenta três cards de cães fictícios no destaque de adoção; as fotos e os dados desses animais vêm da lista `animais` em `frontend/src/data/content.ts`.
- A página `/animais` usa no hero uma foto aleatória de um animal com foto disponível, escolhida ao abrir a página; se nenhuma foto estiver disponível, usa `paginaAdocao.heroImagem`. A seção “Por que adotar?” aparece em uma faixa marrom de largura total, como a seção Quem somos da Home, com texto e chamada à esquerda e três impactos ilustrados à direita (em coluna no mobile). Usa os ícones locais de abrigo, clínica de cuidado e cuidado animal. A chamada “Conheça os animais disponíveis” e o botão do hero usam `#animais-lista`, posicionado nos filtros; busca, filtros e cards mantêm seu comportamento.
- A seção de uso das doações na Home é alimentada por `comoUtilizamos`, mantém quatro categorias agrupando itens semelhantes e exibe todas sem controle “Ver mais”. Na segunda seção de `/doacao`, “Como sua doação ajuda”, os quatro cartões usam os ícones locais de ração, cuidado animal, coração com animais e abrigo, sem moldura ou fundo quadrado.
- Na seção “Doação de recursos” de `/doacao`, saúde veterinária, prevenção e castração são agrupadas em um item, totalizando três opções; a lista de quatro categorias da Home permanece separada.

## Checklist ao finalizar uma alteração

1. Rodar as verificações do(s) projeto(s) afetado(s) (`npm run check`, `python manage.py check`, `python manage.py test`).
2. Revisar `git status` e confirmar que nenhum segredo ou artefato local foi incluído.
3. Atualizar este `AGENTS.md` e, se necessário, `README.md` e `frontend/AGENTS.md`.
