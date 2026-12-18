# AGENTS.md

Guia do monorepo **Patinhas Unidas** para pessoas e agentes de código.

> ## REGRA OBRIGATÓRIA
>
> **Após QUALQUER modificação no repositório — código, configuração, estrutura de pastas, dependências, scripts ou documentação — atualize este `AGENTS.md` no mesmo commit/PR.**
>
> A atualização deve refletir o estado real do projeto (árvore de pastas, comandos, dependências, rotas, convenções e decisões). Uma alteração só é considerada concluída quando o `AGENTS.md` (e, quando aplicável, o `README.md` e o `frontend/AGENTS.md`) estiverem atualizados.

## Visão geral

Monorepo com dois projetos e a documentação do sistema de adoção:

- `frontend/` — site institucional: React 19 + Vite 8 + TypeScript + Tailwind CSS v4 + React Router + Lucide React. Conteúdo editorial estático, sem CMS; animais aprovados também vêm da API.
- `backend/` — API: Django 5.2 + Django REST Framework (views baseadas em `APIView`), JWT Bearer e em cookie `HttpOnly` (PUP-15), storage S3 privado (PUP-14) e OpenAPI (PUP-17).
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
│   ├── usuarios/               # usuário customizado, autenticação e admin
│   ├── animais/                # cadastro/edição de animais, endereços vinculados e fotos
│   ├── adocoes/                # solicitações de adoção
│   └── moderacao/              # histórico administrativo de ocultações, reexibições e remoções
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
- PUP-15: JWT com rotação/blacklist, aceito como Bearer token no cabeçalho `Authorization` e em cookie `HttpOnly` (com CSRF somente no fluxo por cookie).
- PUP-14: `django-storages`, bucket privado, chave de upload e URLs pré-assinadas.
- PUP-17: OpenAPI com `drf-spectacular` em `/api/schema/`, `/api/docs/` e `/api/redoc/`.
- PUP-18: cliente HTTP do frontend (`src/lib/api.ts`, `src/lib/auth.ts` e `src/lib/tokenStore.ts`) com Bearer token no cabeçalho `Authorization`, `credentials: "omit"`, `VITE_API_URL`, refresh automático com rotação e rotas centralizadas em `src/lib/routes.ts`.
- PUP-28/29/31: cadastro público, consulta/edição do próprio perfil (`/api/v1/users/me/`) e listagem paginada de contribuintes para administrador (`/api/v1/admin/contribuintes/`).
- PUP-19: `npm run check`, healthcheck do backend no compose e passo a passo de execução no `README.md`.

`usuarios.User` é o modelo customizado da PUP-20: login por e-mail, perfil contribuinte/administrador e telefone opcional. Endereços ficam na tabela `usuarios.Endereco`, vinculada à conta e com apelido; o campo antigo `User.endereco` é legado e não deve ser usado em novas telas. O app `animais` oferece `GET/POST /api/v1/meus-animais/`, `GET/PATCH/DELETE /api/v1/meus-animais/{id}/` e `POST /api/v1/meus-animais/{id}/retirar/`; o responsável vem da sessão autenticada e as operações de detalhe ficam limitadas aos animais próprios. `DELETE` marca `REMOVIDO` sem apagar o registro, preservando vínculos de adoção e moderação; animais `REMOVIDO` deixam de aparecer em `/api/v1/meus-animais/`, nas listas administrativas e em `/api/v1/animais/`, e não podem mais ser consultados, editados, ter fotos enviadas ou retirados por adoção (404). A retirada por adoção marca `ADOTADO` e o animal continua no painel. A edição de um cadastro `REJEITADO` o devolve para `AGUARDANDO_APROVACAO`, preservando o histórico de análises; `GET /api/v1/meus-animais/{id}/` devolve a última análise (`analise` com decisão, justificativa e data) e as datas de criação/atualização para a página de detalhes. Somente o responsável pelo cadastro edita ou exclui o animal; administradores usam `/meus-animais/` para os próprios animais e a moderação continua separada. Administradores podem consultar animais de contribuintes por `GET /api/v1/admin/contribuintes/{id}/animais/`. A criação exige endereço salvo na mesma conta. Cada animal exige responsável e endereço salvos. O cadastro usa `AGUARDANDO_APROVACAO`, `APROVADO` ou `REJEITADO`; a publicação usa `PUBLICADO`, `OCULTO`, `REMOVIDO` ou `ADOTADO`, iniciando oculta. A quantidade disponível deve ser positiva. Os endpoints de fotos do próprio animal são `GET/POST /api/v1/meus-animais/{id}/fotos/`, `PATCH/DELETE /api/v1/meus-animais/{id}/fotos/{foto_id}/` e `PUT /api/v1/meus-animais/{id}/fotos/ordem/`: o `POST` envia uma imagem JPEG, PNG ou WebP de até 5 MB por requisição, com `ordem` opcional (sem `ordem`, a foto vai para o fim) e `principal` opcional (a primeira foto vira principal automaticamente); o `PATCH` define `principal` e desmarca a principal anterior; o `DELETE` exclui a foto, promove a próxima a principal e remove o arquivo do storage; o `PUT` recebe `{ "fotos": [ids] }` com todas as fotos do animal, sem repetição, e grava a nova ordem. O `GET` de detalhe do responsável inclui `fotos` em ordem de exibição (`id`, `url`, `ordem`, `principal`, `criada_em`). Fotos guardam a chave privada do bucket e o banco impede mais de uma principal por animal. Índices apoiam consultas por responsável/data, status do animal, ordem de fotos e histórico por animal/data nas análises, solicitações e moderações. `AnaliseCadastroAnimal` mantém histórico de decisões APROVADO/REJEITADO com animal, administrador, justificativa opcional e data; animal e administrador referenciados não podem ser excluídos enquanto houver análise, e a validação do modelo exige perfil administrador. `adocoes.SolicitacaoAdocao` vincula interessado a animal protegido contra exclusão, gera protocolo UUID único, inicia pendente e exige justificativa no indeferimento; CPF fica representado por HMAC e valor criptografado conforme TEC-P08. `moderacao.ModeracaoAnimal` mantém histórico de ações OCULTAR/REMOVER com justificativa obrigatória e data automática; animal e administrador ficam protegidos contra exclusão, e a validação exige perfil administrador. Nome é obrigatório, e-mail e telefone opcionais enquanto o formulário não for definido. As respostas de localização contêm apenas bairro, cidade e UF.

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
- Após cada modificação no frontend, reinicie o container com `docker compose restart frontend` ao finalizar.
- Credenciais e portas usam defaults `${VAR:-...}` no compose. O `.env` da raiz é opcional; `backend/.env` e `frontend/.env` são carregados quando existem (`env_file` com `required: false`).
- O comando do backend executa `ensure_bucket` (cria o bucket se faltar), `migrate` e depois sobe o `runserver`.
- `check_infra` (app `common`) valida o PostgreSQL (`SELECT 1`) e o bucket S3 (`head_bucket`). O PostgreSQL é o banco definitivo desde a PUP-13.
- `storage_smoke_test` grava um arquivo privado, confirma que o acesso direto é negado, lê por URL pré-assinada e remove o arquivo.
- No Docker, o backend acessa o storage por `storage:9000`, mas assina as URLs para o navegador com `S3_PUBLIC_ENDPOINT_URL` (padrão `http://localhost:9000`).
- O backend usa `config.settings.dev` no compose e no `manage.py`; `wsgi.py`/`asgi.py` usam `config.settings.prod`.

## Branches e deploy de testes (Render)

- `main` é a branch de integração e do produto: features e correções entram por branches `feat/*` ou `fix/*` e são mergeadas nela. A `main` mantém a autenticação por cookie `HttpOnly` (PUP-15).
- `deploy/testes` é a branch publicada no ambiente temporário de testes do Render. Ela é atualizada por merge da `main` (`git switch deploy/testes && git merge main && git push origin deploy/testes`), mas mantém uma divergência intencional em relação à `main`: a implementação de Bearer token (TEC-P19) desenvolvida em `feat/bearer-auth`, necessária porque frontend e API rodam em origens separadas no Render. Ao mergear a `main` na `deploy/testes`, preserve o commit de Bearer (resolva conflitos mantendo a implementação) e não faça merge da `deploy/testes` de volta na `main`.
- No Render, o frontend e a API rodam como dois serviços Docker separados, sem proxy/Nginx, ambos a partir de `deploy/testes`. URLs, segredos e demais variáveis ficam no painel do Render.
- O ambiente de testes usa o PostgreSQL e o storage S3 externos já configurados por variáveis de ambiente. Não crie um banco novo ao publicar; aplique as migrations no banco configurado.
- Fluxo de liberação: valide na `main`, faça push da `main`, faça merge da `main` na `deploy/testes` (preservando o Bearer) e faça push da `deploy/testes`. O Render observa a `deploy/testes` para o ambiente de testes.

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
- `config.settings.dev` é o padrão do `manage.py` e do Docker Compose; `config.settings.prod` é usado por WSGI/ASGI e pelo `Dockerfile` de produção (Render), recusa o `SECRET_KEY` de desenvolvimento e reconhece `X-Forwarded-Proto` via `SECURE_PROXY_SSL_HEADER` atrás de proxy reverso.
- Rotas de infraestrutura: `/admin/`, `/api/v1/`, `/api/v1/health/`, `/api/schema/`, `/api/docs/` e `/api/redoc/`.
- Rotas de autenticação: `POST /api/v1/auth/register/` (nome, e-mail e senha; cria contribuinte e autentica) e `POST /api/v1/auth/login/` (e-mail e senha) devolvem os dados do usuário com `access` e `refresh` no corpo e também gravam os cookies `HttpOnly`; `POST /api/v1/auth/refresh/` e `POST /api/v1/auth/logout/` aceitam `{ "refresh": "..." }` no corpo (sem CSRF; refresh responde novo par `access`/`refresh`) ou usam o cookie de refresh (com `X-CSRFToken`); `GET /api/v1/auth/me/` aceita Bearer ou cookie. Refresh com token inválido, expirado ou já rotacionado responde `401` com `code: token_not_valid`.
- Rotas de usuários: `GET/PATCH /api/v1/users/me/` (nome e telefone editáveis; e-mail e perfil somente leitura), `GET/POST /api/v1/users/me/enderecos/` e `PATCH/DELETE /api/v1/users/me/enderecos/{id}/` (endereços da própria conta; ViaCEP é usado pelo frontend), além de `GET /api/v1/admin/contribuintes/?page=1&page_size=20` (somente administrador, máximo de 100 por página) e `GET /api/v1/admin/contribuintes/{id}/` (detalhe do contribuinte com `quantidade_animais` e `quantidade_animais_pendentes`, sem expor endereços; 404 para id inexistente ou conta que não seja contribuinte).
- Rotas de animais do painel: `GET/POST /api/v1/meus-animais/`, `GET/PATCH/DELETE /api/v1/meus-animais/{id}/`, `GET/POST /api/v1/meus-animais/{id}/fotos/`, `PATCH/DELETE /api/v1/meus-animais/{id}/fotos/{foto_id}/`, `PUT /api/v1/meus-animais/{id}/fotos/ordem/` e `POST /api/v1/meus-animais/{id}/retirar/`. A listagem retorna os estados de cadastro e publicação; a criação e edição exigem um endereço pertencente à conta responsável. O `GET` de detalhe usa `AnimalDetalheResponsavelSerializer` e devolve `analise` (última decisão, com justificativa e data), `criado_em`, `atualizado_em` e `fotos` (com `id`, `url`, `ordem`, `principal` e `criada_em`); a listagem continua enxuta, sem a análise nem a lista completa de fotos (`foto_url` é a principal ou a primeira). O `PUT /fotos/ordem/` exige todas as fotos do animal sem repetição e responde 400 caso contrário; fotos inexistentes ou de outro animal respondem 404. A exclusão da foto principal promove automaticamente a próxima foto em ordem. Um `PATCH` em cadastro `REJEITADO` o devolve para `AGUARDANDO_APROVACAO` e preserva o histórico de análises. `DELETE` marca o cadastro como `REMOVIDO` e preserva o registro e os vínculos históricos de adoção/moderação; o animal excluído some das listagens do painel e da vitrine, e as operações de detalhe, fotos e retirada respondem 404 para ele. A retirada por adoção marca `ADOTADO` e mantém o animal visível no painel. As operações de detalhe são limitadas aos animais da conta autenticada; administradores só excluem os animais que cadastraram. A localização exposta contém somente bairro, cidade e UF.
- Moderação administrativa de anúncios: `POST /api/v1/admin/animais/{id}/ocultar/`, `POST /api/v1/admin/animais/{id}/reexibir/` e `POST /api/v1/admin/animais/{id}/remover/` são restritos a administradores e exigem `justificativa`; ocultar define publicação `OCULTO` (somente anúncio aprovado e `PUBLICADO`), reexibir devolve para `PUBLICADO` um anúncio aprovado `OCULTO` e remover define `REMOVIDO` (anúncio aprovado `PUBLICADO` ou `OCULTO`); transições inválidas respondem `409`. Cada operação registra ação, anúncio, administrador, justificativa e data em `moderacoes_animais`, dentro de transação. A rota `/admin/moderacao` lista anúncios aprovados publicados ou ocultos, apresenta apenas bairro/cidade/UF e permite ocultar (anúncios na vitrine), reexibir na vitrine (anúncios fora dela) ou remover definitivamente, com justificativa obrigatória, confirmação e feedback por notificação.
- Consulta administrativa de animais: `GET /api/v1/admin/animais/` lista todos os animais para administradores, incluindo nome, ID e perfil de quem cadastrou, localização limitada a bairro, cidade e UF, URL pré-assinada da foto principal (ou primeira foto) e a última análise do cadastro; `GET /api/v1/admin/animais/administrativos/` lista somente os animais cujo responsável tem perfil administrador; `GET /api/v1/admin/animais/{id}/` devolve o detalhe administrativo com responsável, análise e histórico de moderação; `GET /api/v1/admin/contribuintes/{id}/animais/` consulta animais de um contribuinte com o mesmo formato da lista administrativa (responsável, foto principal e última análise). A lista geral é somente leitura para animais de terceiros; administradores podem editar e excluir os animais próprios via rotas `/meus-animais/`. `AnimalAdminListaSerializer` declara `responsavel_id` sem `source` redundante.
- Aprovação administrativa de animais: `GET /api/v1/admin/animais/pendentes/` lista cadastros pendentes de contribuintes; `POST /api/v1/admin/animais/{id}/aprovar/` e `POST /api/v1/admin/animais/{id}/rejeitar/` registram a decisão e o administrador em `AnaliseCadastroAnimal`, aceitam `justificativa` opcional e só operam sobre cadastros ainda pendentes de contribuintes. Aprovar publica o animal; rejeitar mantém a publicação oculta. Animais cadastrados pelo próprio administrador são aprovados e publicados diretamente.
- Vitrine pública: `GET /api/v1/animais/` lista somente animais aprovados e publicados, paginado com `page`/`page_size` (padrão 20, máximo 100, resposta `{ count, next, previous, results }`), com filtros `tipo`, `sexo` e `idade_unidade` (`anos`/`meses`) e busca `busca` por nome ou ID; parâmetros inválidos retornam 400 e página fora do intervalo retorna 404. Retorna apenas bairro, cidade e UF em `localizacao`; `GET /api/v1/animais/{id}/` devolve o detalhe público de um animal aprovado e publicado (com personalidade, condições físicas, doenças, vermifugado, castrado, quantidade disponível, descrição, localização e fotos), sem exigir autenticação e respondendo 404 para animais ocultos, removidos, adotados, pendentes ou rejeitados. Endereço completo e dados do responsável não são serializados. A página `/animais` consome essa listagem paginada pela API (`src/lib/animals.ts`) com filtros de espécie, sexo e unidade de idade, busca com debounce, contador, paginação, estados de carregamento/erro/vazio e cards pelo `AnimalCard` compartilhado com a Home; a localização exibida nos cards é limitada a bairro, cidade e UF. A ficha pública `/animal/:id` consome `GET /api/v1/animais/{id}/` pelo hook `useAnimalDetail`, exibindo galeria de fotos, características, saúde, descrição, localização segura (bairro/cidade/UF), compartilhamento e a ação visível para iniciar a adoção em `/animal/:id/adotar`; a rota de adoção reutiliza o mesmo carregamento e formulário, mantendo os animais fictícios do destaque da Home no conteúdo local. Carregamento, 404 e erro com nova tentativa usam o componente compartilhado `AnimalFeedback`.
- Comandos do backend: `python manage.py ensure_bucket`, `python manage.py check_infra`, `python manage.py storage_smoke_test`, `python manage.py test` e `python manage.py spectacular --file schema.yml --validate`.
- A integração de aprovação e moderação é coberta por `backend/animais/test_approval_moderation.py`, com testes de permissões, fila pendente, decisões e histórico, publicação pública, justificativa obrigatória, publicação direta de animais cadastrados por administradores, reexibição de anúncios ocultos e bloqueio de transições de moderação inválidas.
- A integração ponta a ponta da vitrine é coberta por `backend/animais/test_showcase_integration.py`: cadastro via API, envio de foto, aprovação administrativa, listagem paginada com filtros e busca combinados, detalhe público com contrato seguro (sem endereço completo ou responsável), restrição a animais aprovados e publicados, moderação (ocultar, reexibir e remover), retirada por adoção e acesso anônimo com CORS para o frontend. Execute isoladamente com `python manage.py test animais.test_showcase_integration`.

## Frontend e API (PUP-18)

- **Cliente único:** use `src/lib/api.ts` (`apiRequest` ou `api.get/post/put/patch/delete`). Ele lê `VITE_API_URL`, envia `Authorization: Bearer <access>` a partir de `src/lib/tokenStore.ts`, usa `credentials: "omit"`, tenta `POST /auth/refresh/` uma vez em `401` com o refresh token salvo no corpo e normaliza erros em `ApiError` (`status`, `message`, `fieldErrors`). A exceção de chamada externa é o serviço ViaCEP encapsulado em `src/lib/viacep.ts`.
- **Autenticação:** `src/lib/auth.ts` expõe `auth.register`, `auth.login`, `auth.refresh`, `auth.logout`, `auth.me`, operações de perfil/endereço, listagem de contribuintes e detalhe do contribuinte (`auth.contributor`, com as contagens de animais); `AuthUser` inclui nome, e-mail, perfil, telefone e `tem_endereco`. O cadastro público sempre cria perfil contribuinte e inicia a sessão Bearer; login/cadastro devolvem `access` e `refresh`, salvos por `tokenStore` no `localStorage` (`patinhas:access` e `patinhas:refresh`), e o logout envia o refresh no corpo e limpa os tokens locais.
- **Feedback de ações:** `components/ToastProvider.tsx` fornece `lib/useToast.ts` (`notify(tipo, mensagem)`) em todo o site e painel, com tipos `success`, `warning`, `error` e `info`, anúncio acessível e fechamento automático. Use-o nos resultados de ações do usuário e confirme explicitamente qualquer exclusão antes de executá-la.
- **Confirmação no painel:** exclusões de animais nas listas de contribuintes e administradores usam o diálogo reutilizável e acessível `frontend/src/components/ConfirmDialog.tsx`, com estilo do painel, suporte a Escape/foco e estado de envio; ambas as listas devem manter esse fluxo antes de chamar a API.
- **Sessão e áreas autenticadas:** `AuthProvider` só restaura `/auth/me/` ao abrir o site quando há refresh token salvo (o próprio cliente renova o access expirado pelo corpo); `RequireAuth` protege perfil e cadastro/edição de animal, e restringe a lista de contribuintes ao perfil administrador. O estado do usuário é atualizado após login, cadastro e logout.
- **Perfil e endereços:** `auth.profile`/`auth.updateProfile` usam `/users/me/`; `auth.addresses`, `auth.createAddress`, `auth.updateAddress` e `auth.deleteAddress` gerenciam `/users/me/enderecos/`. A tabela separada aceita vários endereços identificados por apelido. `frontend/src/lib/viacep.ts` consulta o ViaCEP e oferece preenchimento manual se a consulta falhar. O painel exibe o pop-up flutuante e destacado `AddressRequiredNotice` enquanto `tem_endereco` for falso, fixo no canto inferior (largura total no mobile), com fundo marrom, borda laranja, botão “Adicionar endereço” que aponta para `/conta/perfil/editar#enderecos` (ou `/admin/perfil/editar#enderecos`) e abre o formulário de novo endereço já com foco no campo “Apelido”; o pop-up pode ser fechado e a dispensa fica guardada em `sessionStorage` (`patinhas:aviso-endereco`) até o fim da aba, é limpa quando um endereço é salvo e reaparece sempre que a pessoa acessa o formulário de cadastro/edição de animal sem endereço; não aparece na própria página de edição de perfil.
- **Animais:** o formulário de cadastro/edição usa quatro etapas responsivas e animadas — animal, saúde, endereço e descrição/foto — com validação ao avançar, indicador de progresso, foco acessível e respeito a movimento reduzido. Na etapa Animal, idade em anos e meses adicionais ficam lado a lado em uma mesma div, ocupando a segunda coluna da segunda linha com campos compactos. Na etapa Endereço, há um botão “Adicionar novo endereço” que leva ao formulário de endereço do perfil (`#enderecos`); o aviso de endereço ausente não fica dentro do formulário, sendo exibido fora dele pelo pop-up global `AddressRequiredNotice` do painel. Na etapa Descrição e foto, o campo de foto aceita múltiplas imagens JPG/PNG/WebP de até 5 MB cada: no cadastro novo, as prévias ficam pendentes até salvar e a primeira vira principal; na edição, os cartões das fotos existentes permitem adicionar várias fotos (enviadas na hora), definir a principal, subir/descer na ordem e excluir com confirmação (`ConfirmDialog`). Falhas de validação ou envio são informadas por notificação e no próprio campo, e o salvamento aguarda operações de foto em andamento. A localização é vinculada a um endereço da própria conta. Não exponha logradouro, número ou CEP nas respostas de localização; retorne bairro, cidade e UF.
- **Painel da conta:** após login, contribuintes acessam `/conta/perfil`, `/conta/perfil/editar`, `/minha-conta/animais`, `/minha-conta/animais/:id`, `/minha-conta/animais/novo` e `/minha-conta/animais/:id/editar` dentro do painel autenticado com sidebar e atalho visível para animais no perfil; o cabeçalho e o rodapé públicos ficam ocultos. A lista permite editar e excluir cadastros próprios; excluir marca `REMOVIDO`, preserva o histórico e remove o animal do painel e da vitrine. Se a conta não tiver endereço salvo, o painel mostra o pop-up flutuante, destacado e fechável `AddressRequiredNotice`, com botão “Adicionar endereço” que leva direto ao formulário de novo endereço em `/conta/perfil/editar#enderecos` (ou `/admin/perfil/editar#enderecos`); a dispensa vale até fechar a aba e o pop-up não aparece na própria página de edição de perfil. A edição do perfil gerencia vários endereços com apelido; no cadastro/edição de animal, a pessoa seleciona um endereço salvo e a interface informa que somente bairro/cidade/UF serão públicos. Em telas abaixo de `lg`, a sidebar fica recolhida e abre como drawer sobreposto pelo botão de menu, que permanece no fluxo acima do conteúdo para não cobrir títulos; drawer desliza da esquerda para a direita ao abrir e da direita para a esquerda ao fechar, com transição suave ease-in-out de 400 ms e fade do backdrop, respeitando preferência por movimento reduzido. Fecha por botão, Escape ou navegação. Em desktop permanece como coluna fixa. Administradores seguem para `/admin`, onde `/admin/contribuintes`, `/admin/contribuintes/:id`, `/admin/aprovacoes`, `/admin/moderacao`, `/admin/animais`, `/admin/animais/:id`, `/admin/animais/administrativos`, `/admin/perfil`, `/admin/perfil/editar`, `/admin/animais/novo` e `/admin/animais/:id/editar` usam o mesmo layout. `/admin/aprovacoes` apresenta a fila completa de cadastros pendentes para aprovação ou rejeição, com justificativa opcional na rejeição, confirmação antes de aprovar e retorno por notificação; `/admin/moderacao` lista anúncios aprovados e permite ocultar/remover com justificativa obrigatória, confirmação antes do envio e notificação do resultado; `/admin/animais` mostra a origem do cadastro e permite editar/excluir apenas animais do próprio administrador; `/admin/animais/administrativos` lista somente animais cadastrados por contas administrativas. A tela `/admin/contribuintes` oferece busca local por nome/e-mail/telefone na página carregada e lista os dados disponíveis em cards com paginação, sem exibir contagem de usuários; a API entrega 20 registros por página por padrão. Cada card abre `/admin/contribuintes/:id`, a página de detalhe do contribuinte (`pages/ContributorDetailPage.tsx`): ela mostra os dados da conta, as contagens de animais e a lista dos animais cadastrados em modo somente leitura, usando o card compartilhado `components/AdminAnimalCard.tsx` (foto principal, estados, localização e link para `/admin/animais/:id`) também exibido nas listas administrativas de animais.
- **Rotas:** `src/lib/routes.ts` centraliza `/entrar`, `/cadastro`, `/conta/perfil`, `/conta/perfil/editar`, `/minha-conta/animais`, `/minha-conta/animais/:id`, `/minha-conta/animais/novo`, `/minha-conta/animais/:id/editar`, `/admin/aprovacoes`, `/admin/moderacao`, `/admin/animais`, `/admin/animais/:id`, `/admin/animais/administrativos`, `/admin/contribuintes`, `/admin/contribuintes/:id`, `/admin/perfil`, `/admin/perfil/editar` e as rotas administrativas de animais; os destinos de login e do botão “Minha conta” variam conforme o perfil da pessoa; após o login ou o cadastro público, contribuintes são redirecionados para a tela de animais (`/minha-conta/animais`) como primeira tela do painel (administradores vão para `/admin/perfil`).
- **Meus animais:** `/minha-conta/animais` consome `GET /meus-animais/` por `src/lib/animals.ts` e apresenta os cadastros em cards responsivos com o mesmo padrão visual da lista administrativa e largura de conteúdo limitada a `max-w-6xl` em ambos os painéis, foto principal (ou primeira foto) por URL pré-assinada, espécie, sexo, idade, estados de cadastro/publicação e acesso à edição. Sem foto, o card usa a inicial do nome como avatar. Os estados aparecem em chips com ícone e cor (`components/AnimalStatusBadge.tsx`, usado também pelas telas administrativas): aguardando aprovação em laranja-claro, aprovado em marrom e rejeitado em terracota; a vitrine usa chips contornados. A área de imagem e informações de cada card é um link para `/minha-conta/animais/:id` (e `/admin/animais/:id` no painel administrativo), com dica “Ver detalhes”; editar e excluir ficam fora do link. A página `pages/AnimalDetailPage.tsx` (mesma view para os dois painéis, prop `admin`) mostra foto (no painel do contribuinte, galeria com miniaturas quando há mais de uma foto), dados completos, localização limitada a bairro/cidade/UF, situação do cadastro, a última análise com destaque para o motivo da rejeição (e aviso de reenvio quando o cadastro voltou para análise), histórico de moderação no painel administrativo, além das ações de editar/excluir e do acesso à vitrine quando publicado. Estados de carregamento, 404 e erro com retry orientam a pessoa. A lista inclui estados de carregamento, erro e vazio.
- **Env:** `VITE_API_URL` (sem barra final) é a única variável do frontend; no Render (origens separadas) aponte para a URL pública da API com `/api/v1` (por exemplo, `https://patinhas-unidas-api.onrender.com/api/v1`), e use `/api/v1` quando frontend e API compartilharem a mesma origem.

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

- **JWT:** `djangorestframework-simplejwt` com access de 15 min, refresh de 7 dias, `ROTATE_REFRESH_TOKENS` e `BLACKLIST_AFTER_ROTATION`. O app `rest_framework_simplejwt.token_blacklist` exige migrations. O DRF tenta `BearerJWTAuthentication` primeiro (cabeçalho `Authorization: Bearer <access>`) e depois `CookieJWTAuthentication` (cookie `access`) para compatibilidade.
- **Cookies:** `access` (path `/api/v1/`), `refresh` (path `/api/v1/auth/`) e `csrftoken`. Todos são `HttpOnly`, exceto o CSRF; `Secure` é forçado em produção e `SameSite=Lax`. O fluxo Bearer não depende de cookies; o fluxo por cookie permanece para mesma origem e testes.
- **CSRF:** `BearerJWTAuthentication` não exige CSRF (o navegador não anexa o cabeçalho automaticamente); `CookieJWTAuthentication` usa `enforce_csrf` em métodos de escrita autenticados. `refresh` e `logout` exigem `X-CSRFToken` somente quando o refresh vem do cookie; com refresh no corpo (`{ "refresh": "..." }`) não há checagem de CSRF e o refresh responde com novo par `access`/`refresh`. O login é isento (ainda não há sessão).
- **Permissões:** o padrão do DRF é `IsAuthenticated`; rotas públicas precisam declarar `AllowAny` (ou `permission_classes = []`).
- **Permissões reutilizáveis:** `common.permissions.IsAuthenticatedUser` exige sessão; `HasUserProfile` usa `allowed_profiles` na view; `IsResourceOwnerOrAdminReadOnly` permite operação ao proprietário (campo padrão `usuario`, configurável por `owner_field`) e somente leitura a administradores em recursos alheios. As autenticações JWT anunciam challenge para que rotas protegidas sem sessão retornem `401`.
- **Storage:** `common.storage.PrivateMediaStorage` (bucket privado, sem URL pública). Use `presigned_url(key)` para leitura, `animal_photo_upload_to` para a chave `animais/{animal_id}/{uuid}.{ext}` e `validate_image_file` para JPEG/PNG/WebP até 5 MB. `PrivateMediaStorage.generate_filename` normaliza a chave para `/`, então a chave gerada no Windows é idêntica à do Linux/Docker.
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
- O H1 e o trecho em destaque do `PageHero` usam marrom nas páginas de adoção, doação e voluntariado. No slide de apresentação da Home, H1, descrição e botão ficam em uma coluna flex com espaçamento próprio no desktop, e o botão usa somente a largura do conteúdo.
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
