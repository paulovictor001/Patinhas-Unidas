# Sistema de Adoção de Animais

> **Documento 04 · Arquitetura e decisões técnicas**\
> Versão 0.2 · Propostas aceitas incorporadas; itens pendentes na seção 11

------------------------------------------------------------------------

## 1. Objetivo e escopo

Este documento descreve como o sistema será construído: componentes, tecnologias, autenticação, segurança, API, armazenamento de arquivos e ambientes. Ele complementa os documentos 01 (requisitos), 02 (regras de negócio) e 03 (modelagem do banco de dados).

O site institucional da OMG já existe. O que será implementado é o sistema de adoção e as telas necessárias a serem integradas ao site.

### 1.1 Como ler este documento

| Marcação | Significado |
| --- | --- |
| **Decisão** | Definido pela equipe, seja por decisão direta ou por proposta aceita. Só muda com nova decisão. |
| **Proposta TEC-Pxx** | Sugestão que ainda depende de aceite. |
| **A validar** | Ponto que depende de informação ou de definição externa. |

O histórico de aceite de cada proposta está na seção 12.

------------------------------------------------------------------------

## 2. Visão geral da arquitetura

O sistema terá quatro componentes: frontend, backend, banco de dados e um serviço de armazenamento de arquivos compatível com S3.

| Componente | Responsabilidade |
| --- | --- |
| Frontend | Telas públicas, área do contribuinte e área administrativa. |
| Backend | API, regras de negócio, autenticação, autorização e acesso ao armazenamento. |
| Banco de dados | Dados de usuários, animais, solicitações e moderação (documento 03). |
| Armazenamento de arquivos | Fotos dos animais, em serviço compatível com S3. |

``` mermaid
flowchart LR
    N[Navegador] --> F[Frontend<br/>React + Vite]
    F -->|HTTP /api| B[Backend<br/>Django REST Framework]
    B --> D[(PostgreSQL)]
    B --> S[(Armazenamento<br/>compatível com S3)]
```

### 2.1 Armazenamento compatível com S3

**Decisão:** o serviço de armazenamento será acessado por um protocolo compatível com S3. A comunicação no código deve ser feita de forma que qualquer serviço compatível com S3 possa ser usado, alterando apenas a configuração (endpoint, credenciais e nome do bucket). O serviço definitivo para produção ainda não está definido.

**Decisão (TEC-P01):** em desenvolvimento será usado o **MinIO** como serviço S3 local, em um contêiner do Docker Compose.

**Decisão (TEC-D08):** em desenvolvimento será usada a imagem `pgsty/silo:RELEASE.2026-10-26T00-00-00Z`, fork mantido pela comunidade Pigsty, compatível com a API S3 e com as variáveis `MINIO_*`. A escolha decorre do fim da publicação das imagens comunitárias oficiais do MinIO (outubro de 2025). A tag é fixa no `docker-compose.yml` e deve ser revista a cada atualização do ambiente.

------------------------------------------------------------------------

## 3. Stack tecnológica

| Camada | Tecnologia | Status |
| --- | --- | --- |
| Backend | Django REST Framework, com views baseadas na classe `APIView` | **Decisão** |
| Frontend | React com Vite, Tailwind CSS e React Router | **Decisão** |
| Banco de dados | PostgreSQL | **Decisão** |
| Contêineres | Docker Compose para criação e comunicação dos contêineres | **Decisão** |
| Autenticação | JWT Bearer e em cookie `HttpOnly` (seção 4) | **Decisão** (TEC-P04, TEC-P06 e TEC-P19) |
| Armazenamento | Serviço compatível com S3; MinIO em desenvolvimento (seção 2.1) | **Decisão**; serviço de produção a validar |
| Versões de Python, Django e Node | Versões estáveis e com suporte vigente, fixadas nos arquivos de dependências | **Decisão** (TEC-P02); versões exatas a validar |
| Biblioteca JWT | `djangorestframework-simplejwt` | **Decisão** (TEC-P03) |
| Acesso ao S3 | `django-storages` com `boto3` | **Decisão** (TEC-P12) |
| Documentação da API | OpenAPI gerada com `drf-spectacular` | **Decisão** (TEC-P11) |
| Servidor em produção | Gunicorn atrás de Nginx | **Decisão** (TEC-P15) |

**Observação sobre `APIView`:** como a decisão é usar `APIView` em vez de `ViewSet`, cada rota terá métodos explícitos (`get`, `post`, `patch`). Isso deixa o código mais direto, mas exige que paginação, filtros e permissões sejam declarados em cada view. Por isso o projeto deve ter classes base e permissões reutilizáveis (seção 8).

------------------------------------------------------------------------

## 4. Autenticação e autorização

### 4.1 Decisões gerais

A autenticação do sistema utilizará token JWT. Quando frontend e API compartilham a mesma origem, o token de acesso (*access token*) é armazenado em um cookie com a flag `HttpOnly`, evitando que o token fique acessível a scripts executados no navegador (por exemplo, em ataques de XSS) e adicionando uma camada extra de segurança (TEC-P04 e TEC-P06).

Quando frontend e API ficam em origens diferentes — como no ambiente temporário de testes no Render (seção 9.4) —, o cookie `HttpOnly` não é enviado entre sites. Nesse cenário, o token de acesso é enviado no cabeçalho `Authorization: Bearer <token>`, e o frontend persiste o par `access`/`refresh` para manter a sessão (TEC-P19). O fluxo por cookie continua disponível para compatibilidade e para o cenário de mesma origem.

Quando o token de acesso expirar, o sistema utilizará um token de renovação (*refresh token*), com tempo de expiração maior, para emitir um novo token de acesso sem exigir novo login. O refresh é rotacionado a cada uso e o anterior entra na *blacklist*.

### 4.2 Decisões de implementação

| ID | Decisão | Justificativa |
| --- | --- | --- |
| TEC-P03 | Usar `djangorestframework-simplejwt` para emitir e validar os tokens. | Biblioteca consolidada, evita implementar JWT manualmente. |
| TEC-P04 | Manter uma classe de autenticação do DRF que lê o token de acesso do cookie `HttpOnly` (compatibilidade de mesma origem). | O `HttpOnly` impede o JavaScript de ler o token, então o navegador precisa enviá-lo sozinho no cookie. |
| TEC-P05 | Token de acesso com 15 minutos e *refresh token* com 7 dias, com rotação do *refresh token* a cada uso e invalidação do anterior (*blacklist*). | Limita o dano de um token vazado sem obrigar o usuário a logar toda hora. |
| TEC-P06 | Cookies com `HttpOnly`, `Secure` (em produção) e `SameSite=Lax`, com proteção contra CSRF nas requisições que alteram dados quando o cookie é usado. | Quando o cookie é enviado automaticamente, o navegador também pode enviá-lo em requisições de outros sites. |
| TEC-P19 | Aceitar Bearer token no cabeçalho `Authorization` para origens separadas, com `BearerJWTAuthentication` antes da autenticação por cookie; login/cadastro devolvem `access` e `refresh` no corpo, e refresh/logout aceitam o refresh no corpo sem CSRF. | Permite frontend e API em domínios diferentes sem depender de cookies de terceiros, mantendo o fluxo `HttpOnly` para o cenário de mesma origem. |

### 4.3 Frontend e backend em desenvolvimento

**Decisão:** não será usado *proxy* no servidor do Vite (TEC-P06b recusada). Em desenvolvimento, o frontend e o backend rodam em portas diferentes.

**Proposta TEC-P18 — CORS com credenciais em desenvolvimento.** Como consequência dessa decisão, o backend precisa permitir requisições vindas da origem do frontend. A proposta é:

- Usar `django-cors-headers`, liberando apenas a origem do frontend (por exemplo, `http://localhost:5173`) e habilitando o envio de credenciais.
- Configurar a lista de origens confiáveis para o CSRF do Django.
- No frontend, enviar o Bearer token no cabeçalho `Authorization` (TEC-P19), usando `credentials: "omit"` para não depender de cookies. As credenciais (`credentials: "include"` no `fetch`, ou `withCredentials: true` no Axios) permanecem permitidas para o fluxo compatível por cookie.

Essas configurações vêm do `backend/.env` e do `frontend/.env`, então produção (mesma origem, via Nginx) não precisa de CORS. No ambiente temporário de testes com origens separadas (seção 9.4), o CORS é obrigatório.

### 4.4 Fluxo de login e renovação

**Fluxo Bearer (origens separadas e padrão do frontend):**

``` mermaid
sequenceDiagram
    participant N as Navegador
    participant B as Backend

    N->>B: POST /api/v1/auth/login (e-mail e senha)
    B-->>N: 200 { dados do usuário, access, refresh }
    N->>B: Requisição autenticada (Authorization: Bearer access)
    B-->>N: 200 OK
    Note over N,B: Token de acesso expira
    N->>B: Requisição autenticada
    B-->>N: 401 Não autorizado
    N->>B: POST /api/v1/auth/refresh { refresh }
    B-->>N: 200 { novo access, novo refresh }
    N->>B: Repete a requisição original com o novo access
    B-->>N: 200 OK
```

**Fluxo por cookie `HttpOnly` (compatibilidade de mesma origem):**

``` mermaid
sequenceDiagram
    participant N as Navegador
    participant B as Backend

    N->>B: POST /api/v1/auth/login (e-mail e senha)
    B-->>N: Set-Cookie: access (HttpOnly) e refresh (HttpOnly)
    N->>B: Requisição autenticada (cookie enviado automaticamente)
    B-->>N: 200 OK
    Note over N,B: Token de acesso expira
    N->>B: Requisição autenticada
    B-->>N: 401 Não autorizado
    N->>B: POST /api/v1/auth/refresh (cookie de refresh + X-CSRFToken)
    B-->>N: Set-Cookie: novo access (e novo refresh)
    N->>B: Repete a requisição original
    B-->>N: 200 OK
```

### 4.5 Autorização

As permissões serão verificadas no servidor (RNF-005), com base no perfil e na propriedade do recurso. O frontend apenas reflete essas regras na interface.

| Regra | Onde é aplicada | Referência |
| --- | --- | --- |
| O perfil (`CONTRIBUINTE` ou `ADMINISTRADOR`) define as rotas permitidas. | Classes de permissão do DRF. | RF-003 |
| Só o responsável gerencia as solicitações dos próprios animais. | Permissão por objeto (`responsavel_id`). | BD-R07, RN-021 |
| O administrador acessa solicitações de animais de contribuintes só para leitura. | Permissão que bloqueia métodos de escrita. | BD-R08, BD-R09, RN-023 |
| A moderação não dá permissão para alterar solicitações. | Rotas de moderação separadas das rotas de solicitação. | BD-R12, RN-030 |

------------------------------------------------------------------------

## 5. Segurança

| ID | Decisão | Justificativa | Referência |
| --- | --- | --- | --- |
| TEC-P07 | Usar Argon2 como algoritmo de hash de senha, no lugar do padrão do Django. | Algoritmo mais resistente a ataques com hardware dedicado. | RNF-004 |
| TEC-P08 | Proteger o CPF com duas formas: um HMAC (SHA-256, com chave secreta do servidor) para validar a consulta de protocolo, e o valor criptografado para exibição ao responsável. | A consulta exige CPF e protocolo juntos, então o sistema precisa comparar sem expor o dado. A chave fica em variável de ambiente. | RNF-006, RNF-007, BD-P08 |
| TEC-P09 | Limitar tentativas na consulta de protocolo (*throttling* do DRF), por exemplo 5 por minuto por IP, e responder sempre com a mesma mensagem genérica quando CPF e protocolo não conferem. | Impede adivinhar protocolos e não revela se um protocolo existe. | RNF-007, RFI-012 |

Medidas adicionais, adotadas por serem práticas básicas:

- Segredos (chave do Django, credenciais do banco e do S3, chave do HMAC) ficam em variáveis de ambiente, nunca no repositório.
- Comunicação em HTTPS em produção.
- Validação de entrada no backend para todos os campos, independentemente da validação do frontend.
- Dados pessoais de interessados nunca são devolvidos por rotas públicas (RNF-006).

------------------------------------------------------------------------

## 6. API

**Decisão (TEC-P10):** convenções da API.

| Item | Convenção |
| --- | --- |
| Estilo | REST com JSON. |
| Prefixo e versão | `/api/v1/`. |
| Autenticação | Bearer token no cabeçalho `Authorization` (padrão do frontend); cookie `HttpOnly` como alternativa compatível de mesma origem (seção 4). |
| Paginação | Em todas as listagens (RFI-003), com parâmetros `page` e `page_size`. |
| Filtros | Por parâmetros de consulta, por exemplo `?tipo=GATO&status=PENDENTE`. |
| Erros | Formato único: código HTTP adequado e corpo com mensagem e erros por campo (RFI-008). |
| Consulta de protocolo | Via `POST`, para que o CPF não apareça na URL nem em logs de acesso. |

### 6.1 Endpoints principais

| Módulo | Método e rota | Quem acessa | Referência |
| --- | --- | --- | --- |
| Autenticação | `POST /auth/register` | Visitante | RF-001 |
| Autenticação | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` | Usuários cadastrados | RF-002 |
| Perfil | `GET /users/me`, `PATCH /users/me` | Contribuinte / Administrador | RF-003, RF-004 |
| Endereços | `GET` e `POST /users/me/enderecos`, `PATCH` e `DELETE /users/me/enderecos/{id}` | Contribuinte / Administrador (própria conta) | Perfil / locais dos animais |
| Área pública | `GET /animais`, `GET /animais/{id}` | Qualquer pessoa | RF-018 a RF-022 |
| Solicitação | `POST /animais/{id}/solicitacoes` | Qualquer pessoa | RF-024 a RF-027 |
| Consulta | `POST /protocolos/consulta` | Qualquer pessoa | RF-029 a RF-031 |
| Meus animais | `GET` e `POST /meus-animais` | Contribuinte / Administrador | RF-006 a RF-008 |
| Meus animais | `GET` e `PATCH /meus-animais/{id}` | Responsável | RF-009 |
| Meus animais | `POST /meus-animais/{id}/fotos` | Responsável | RF-007 |
| Meus animais | `POST /meus-animais/{id}/retirar` | Responsável | RF-010, RF-043 |
| Solicitações recebidas | `GET /meus-animais/solicitacoes` (com filtro `status`) | Responsável | RF-032, RF-034 |
| Solicitações recebidas | `GET /solicitacoes/{id}`, `PATCH /solicitacoes/{id}/status` | Responsável | RF-035 a RF-037 |
| Aprovação | `GET /admin/animais/pendentes` | Administrador | RF-013 |
| Aprovação | `POST /admin/animais/{id}/aprovar`, `POST /admin/animais/{id}/rejeitar` | Administrador | RF-013 |
| Moderação | `POST /admin/animais/{id}/ocultar`, `POST /admin/animais/{id}/remover` | Administrador | RF-015, RF-016 |
| Acompanhamento | `GET /admin/contribuintes`, `GET /admin/contribuintes/{id}/animais` | Administrador | RF-005, RF-011 |
| Acompanhamento | `GET /admin/animais/{id}/solicitacoes` (somente leitura) | Administrador | RF-038, RF-039 |

**Decisão (TEC-P11):** gerar a especificação OpenAPI automaticamente com `drf-spectacular`, para o frontend e o backend consultarem os contratos da API sempre atualizados. Com `APIView`, será preciso anotar cada view para a geração funcionar bem.

------------------------------------------------------------------------

## 7. Armazenamento de arquivos

| ID | Decisão | Justificativa |
| --- | --- | --- |
| TEC-P12 | O upload das fotos passa pelo backend, que valida e grava no S3 usando `django-storages` com `boto3`. Apenas JPEG, PNG e WebP, com tamanho máximo de 5 MB por foto. | Mantém a validação em um só lugar e a configuração do S3 apenas no servidor. |
| TEC-P13 | O bucket é privado. A API devolve URLs pré-assinadas de curta duração para exibir as fotos. | Fotos de animais ocultos, removidos ou em análise não ficam acessíveis por link direto (RF-017). |
| TEC-P12b | Nome do arquivo no bucket gerado pelo sistema, no formato `animais/{animal_id}/{uuid}.{extensão}`. O `arquivo_url` do banco guarda a chave, não a URL completa. | Evita colisão de nomes e permite trocar o serviço S3 sem alterar os dados. |

Ponto ainda aberto que afeta esta seção: a quantidade de fotos por animal (BD-P02). A estrutura adotada já aceita várias fotos.

------------------------------------------------------------------------

## 8. Estrutura do projeto

**Decisão (TEC-P14):** um repositório com duas pastas principais e o `docker-compose.yml` na raiz.

``` text
projeto/
├── backend/
│   ├── config/          # configurações do Django
│   ├── usuarios/        # tabela usuarios, autenticação
│   ├── animais/         # animais, fotos, analises_cadastros_animais
│   ├── adocoes/         # solicitacoes_adocao, protocolo
│   ├── moderacao/       # moderacoes_animais
│   └── common/          # permissões, paginação e classes base reutilizáveis
├── frontend/
│   └── src/
└── docker-compose.yml
```

Cada aplicação Django corresponde a um grupo de tabelas do documento 03. Isso atende ao RNF-013 (manutenibilidade) e mantém as regras de autorização próximas dos dados que protegem.

------------------------------------------------------------------------

## 9. Ambientes e implantação

### 9.1 Docker Compose

**Decisão:** o ambiente será criado e orquestrado com Docker Compose.

| Serviço | Função | Observação |
| --- | --- | --- |
| `db` | PostgreSQL | Volume persistente para os dados. |
| `backend` | Django REST Framework | Depende do `db` e do `storage`. |
| `frontend` | React com Vite | Servidor de desenvolvimento, em porta própria. |
| `storage` | MinIO (S3 compatível) | Serviço local apenas em desenvolvimento (seção 2.1). |

### 9.2 Variáveis de ambiente

**Decisão:** haverá um arquivo `.env` geral, na raiz, e um `.env` separado para o backend e outro para o frontend. A separação deixa a configuração mais organizada e evita que um componente tenha acesso a variáveis que não usa.

| Arquivo | Uso | Conteúdo previsto |
| --- | --- | --- |
| `.env` (raiz) | Lido pelo Docker Compose. | Valores compartilhados entre contêineres, como credenciais do banco e do armazenamento, nomes e portas dos serviços. |
| `backend/.env` | Lido pelo backend. | Chave secreta do Django, configurações de JWT e cookies, chave do HMAC do CPF, endpoint e bucket do S3, origens permitidas. |
| `frontend/.env` | Lido pelo Vite. | Somente valores públicos, como a URL base da API. |

### 9.3 Produção

**Decisão (TEC-P15):** em produção, o backend roda com Gunicorn atrás de um Nginx, que também entrega os arquivos estáticos do frontend compilado. O servidor de desenvolvimento do Vite não é usado. Isso deixa frontend e API na mesma origem.

**Backup:** o RNF-014 exige rotina de backup e procedimento de restauração. A proposta TEC-P16 não foi aceita no momento, e o assunto permanece pendente (TEC-D07).

Hospedagem de produção e domínio: **a validar**.

### 9.4 Ambiente temporário de testes (Render)

**Decisão operacional:** para validação com as pessoas interessadas, o sistema será publicado temporariamente no Render em dois serviços Docker separados — frontend e API, cada um com sua própria URL `*.onrender.com` —, sem proxy reverso ou Nginx entre eles. Essa montagem é temporária e não substitui a decisão TEC-P15 para a produção definitiva.

- A publicação parte da branch `deploy/testes`. A `main` é a branch de integração e do produto, com autenticação por cookie `HttpOnly`: branches `feat/*` e `fix/*` são mergeadas nela e, a cada liberação para testes, a `main` é mergeada na `deploy/testes`.
- A `deploy/testes` mantém uma divergência intencional em relação à `main`: a implementação de Bearer token (TEC-P19) desenvolvida em `feat/bearer-auth`, necessária porque frontend e API ficam em origens separadas no Render. Ao mergear a `main` na `deploy/testes`, preserve o commit de Bearer e não faça merge da `deploy/testes` de volta na `main`; a divergência dura até a validação do ambiente de testes.
- Variáveis de ambiente, segredos, banco PostgreSQL e bucket S3 são definidos no painel do Render e não são versionados.
- O banco PostgreSQL existente é usado pelo ambiente de testes por meio das variáveis de ambiente; não é criado um banco novo. O backend aplica as migrations ao iniciar.
- Por causa das origens separadas entre frontend e API, o ambiente de testes usa Bearer token (TEC-P19): o login/cadastro devolve `access` e `refresh`, o frontend envia `Authorization: Bearer <access>` e a renovação envia o refresh no corpo. O fluxo por cookie `HttpOnly` permanece no código para compatibilidade.

------------------------------------------------------------------------

## 10. Integração com o site institucional

O site institucional já existe e o sistema será integrado a ele. Ainda não está definido como isso será feito. As opções mais comuns são:

| Opção | Descrição | Ponto de atenção |
| --- | --- | --- |
| Mesmo domínio, em um caminho próprio | O sistema roda em, por exemplo, `/adocao`, com o site institucional no restante. | Melhor para cookies, pois fica na mesma origem. Exige configurar o servidor web. |
| Subdomínio | O sistema roda em, por exemplo, `adocao.exemplo.org`. | Exige configurar o domínio do cookie e o CORS. |
| Telas incorporadas ao site | As telas novas são montadas dentro do site existente. | Depende da tecnologia do site institucional. |

**A validar:** qual tecnologia o site institucional usa e qual das opções acima é viável. Essa definição afeta a configuração dos cookies (seção 4) e do Nginx (TEC-P15).

------------------------------------------------------------------------

## 11. Decisões pendentes

| ID | Questão | Impacto |
| --- | --- | --- |
| TEC-D01 | Serviço S3 para produção. | Configuração, custo e backup do armazenamento. |
| TEC-D02 | Forma de integração com o site institucional. | Cookies, CORS, Nginx e roteamento do frontend. |
| TEC-D03 | Hospedagem e domínio de produção. | Implantação e HTTPS. |
| TEC-D04 | Versões exatas de Python, Django e Node. | Arquivos de dependências e imagens Docker. |
| TEC-D06 | Quantidade de fotos por animal (BD-P02). | Validação e armazenamento. |
| TEC-D07 | Estratégia, frequência e retenção do backup e da restauração (RNF-014). | Custo e recuperação de dados. |

------------------------------------------------------------------------

## 12. Registro de aceite das propostas

| ID | Proposta | Decisão | Observação |
| --- | --- | --- | --- |
| TEC-P01 | SeaweedFS como S3 local em desenvolvimento. | Recusada | Será usado o MinIO (seção 2.1). |
| TEC-P02 | Versões estáveis e com suporte vigente de Python, Django e Node, fixadas. | Aceita | |
| TEC-P03 | `djangorestframework-simplejwt` para o JWT. | Aceita | |
| TEC-P04 | Classe de autenticação do DRF que lê o token do cookie. | Aceita | Mantida como alternativa compatível de mesma origem. |
| TEC-P05 | Access de 15 min, *refresh* de 7 dias, com rotação e *blacklist*. | Aceita | |
| TEC-P06 | Cookies `HttpOnly`, `Secure` e `SameSite=Lax`, com proteção CSRF. | Aceita | CSRF exigido somente quando o cookie é usado. |
| TEC-P06b | Proxy do Vite para `/api` em desenvolvimento. | Recusada | Evitar complexidade extra. Ver TEC-P18. |
| TEC-P07 | Argon2 para hash de senha. | Aceita | |
| TEC-P08 | CPF com HMAC para consulta e valor criptografado para exibição. | Aceita | |
| TEC-P09 | Limite de tentativas e mensagem genérica na consulta de protocolo. | Aceita | |
| TEC-P10 | Convenções da API e endpoints da seção 6. | Aceita | |
| TEC-P11 | OpenAPI com `drf-spectacular`. | Aceita | |
| TEC-P12 | Upload pelo backend com `django-storages` e `boto3`; JPEG, PNG e WebP até 5 MB. | Aceita | |
| TEC-P12b | Chave dos arquivos no formato `animais/{animal_id}/{uuid}.{extensão}`. | Aceita | |
| TEC-P13 | Bucket privado e URLs pré-assinadas de curta duração. | Aceita | |
| TEC-P14 | Estrutura de pastas e aplicações Django da seção 8. | Aceita | |
| TEC-P15 | Gunicorn e Nginx em produção. | Aceita | |
| TEC-P16 | Backup diário do PostgreSQL e replicação do bucket. | Recusada | Backup segue pendente (TEC-D07). |
| TEC-P17 | Regras dos `.env`: exemplos versionados, valores compartilhados só na raiz e nenhum segredo no frontend. | Recusada | A divisão em três arquivos `.env` continua como decisão (seção 9.2). |
| TEC-P18 | CORS com credenciais em desenvolvimento (seção 4.3). | Aguardando aceite | Consequência da recusa de TEC-P06b. |
| TEC-P19 | Bearer token para origens separadas, mantendo o cookie `HttpOnly` como alternativa de mesma origem. | Aceita | Implementado em `feat/bearer-auth` e na `deploy/testes` (seção 9.4); a `main` permanece com cookie `HttpOnly`. |

------------------------------------------------------------------------

## 13. Limites do documento

Este é um rascunho. Apenas a proposta TEC-P18 aguarda aceite e, até lá, não deve ser implementada. Os itens da seção 11 devem ser validados com a OMG ou definidos no início do projeto.
