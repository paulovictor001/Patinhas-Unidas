# Sistema de Adoção de Animais

> **Documento 03 · Modelagem do banco de dados**\
> Versão 1.1 · Revisão de estrutura, entidades e tabelas

------------------------------------------------------------------------

## 1. Objetivo da modelagem

Este documento apresenta uma proposta de modelagem lógica para armazenar
usuários, animais, fotos, análises de cadastro, solicitações de adoção e
ações de moderação.

A estrutura foi derivada dos requisitos e das regras de negócio. Campos
ou estruturas que dependem de decisões ainda não tomadas estão
identificados como **proposta** ou **a validar**.

## 2. Visão geral das entidades

| Entidade | Tabela sugerida | Finalidade |
| --- | --- | --- |
| Usuário | `usuarios` | Armazenar contas de contribuintes e administradores. |
| Animal | `animais` | Armazenar os dados dos animais e seu responsável. |
| Foto do animal | `fotos_animais` | Armazenar referências às fotos associadas aos animais. |
| Análise de cadastro | `analises_cadastros_animais` | Registrar decisões administrativas sobre cadastros de contribuintes. |
| Solicitação de adoção | `solicitacoes_adocao` | Armazenar os interessados, o protocolo e o andamento de cada solicitação. |
| Moderação de animal | `moderacoes_animais` | Registrar ocultações e remoções de anúncios e suas justificativas. |

### 2.1 Relacionamentos principais

| Origem | Relacionamento | Destino | Cardinalidade |
| --- | --- | --- | --- |
| `usuarios` | cadastra | `animais` | 1:N |
| `usuarios` | possui | `enderecos` | 1:N |
| `enderecos` | informa o local de | `animais` | 1:N |
| `animais` | possui | `fotos_animais` | 1:N |
| `animais` | recebe | `analises_cadastros_animais` | 1:N, se houver histórico |
| `usuarios` | realiza | `analises_cadastros_animais` | 1:N |
| `animais` | recebe | `solicitacoes_adocao` | 1:N |
| `animais` | recebe | `moderacoes_animais` | 1:N |
| `usuarios` | realiza | `moderacoes_animais` | 1:N |

------------------------------------------------------------------------

## 3. Dicionário de dados

### 3.1 Tabela `usuarios`

**Finalidade:** armazenar as contas dos usuários autenticados.

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Inteiro / UUID | Sim | Chave primária. |
| `nome` | Texto | Sim | Nome do usuário. |
| `email` | Texto | Sim | Único; utilizado na autenticação. |
| `senha_hash` | Texto | Sim | Hash seguro da senha; nunca armazenar senha em texto puro. |
| `perfil` | Enum / Texto | Sim | `CONTRIBUINTE` ou `ADMINISTRADOR`. |
| `endereco` | Texto | Não | Campo legado preservado na migração; novos endereços ficam em tabela própria. |
| `telefone` | Texto | Não | Informação complementar; pode ser utilizado para contato por WhatsApp. |
| `ativo` | Booleano | Proposta | Indica se a conta está ativa. |
| `criado_em` | Data/hora | Sim | Data de criação do registro. |
| `atualizado_em` | Data/hora | Sim | Data da última atualização. |

**Regras associadas:** - O cadastro inicial exige nome, e-mail e
senha. - Endereço e telefone podem ser preenchidos posteriormente. - O
perfil determina as permissões do usuário.

### 3.1.1 Tabela `enderecos`

Cada conta pode cadastrar vários endereços identificados por apelido. O
CEP, logradouro, número, bairro, cidade e UF são obrigatórios para novos
registros; complemento é opcional. O ViaCEP auxilia no preenchimento pelo
CEP. Os dados completos ficam privados; animais expõem somente bairro,
cidade e UF.

### 3.2 Tabela `animais`

**Finalidade:** armazenar os dados do animal e a associação com o
usuário responsável.

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Inteiro / UUID | Sim | Chave primária. |
| `responsavel_id` | Inteiro / UUID | Sim | FK para `usuarios.id`; usuário que realizou o cadastro. |
| `tipo` | Enum / Texto | Sim | `GATO` ou `CACHORRO`. |
| `sexo` | Enum / Texto | Sim | `MACHO` ou `FEMEA`. |
| `idade_anos` | Inteiro | A validar | Idade em anos; não negativa. |
| `idade_meses` | Inteiro | A validar | Idade em meses; definir se representa complemento de 0 a 11 ou total de meses. |
| `vermifugado` | Booleano | Sim | Indica se o animal foi vermifugado. |
| `castrado` | Booleano | Sim | Indica se o animal foi castrado. |
| `condicoes_fisicas` | Texto | A validar | Descrição das condições físicas. |
| `doencas` | Texto | Não | Doenças existentes, quando houver. |
| `personalidade` | Texto | A validar | Características de personalidade. |
| `quantidade_disponivel` | Inteiro | A validar | Quantidade informada no cadastro; regra para ninhadas/grupos pendente. |
| `descricao` | Texto | Sim | Descrição resumida do animal. |
| `endereco_id` | Inteiro | Sim | FK para `enderecos.id`; o endereço completo fica privado. A localização pública exibe somente bairro, cidade e UF. |
| `status_cadastro` | Enum / Texto | Sim | `AGUARDANDO_APROVACAO`, `APROVADO` ou `REJEITADO`; padrão `AGUARDANDO_APROVACAO`. |
| `status_publicacao` | Enum / Texto | Sim | `PUBLICADO`, `OCULTO`, `REMOVIDO` ou `ADOTADO`; padrão `OCULTO`. |
| `criado_em` | Data/hora | Sim | Data de cadastro. |
| `atualizado_em` | Data/hora | Sim | Data da última atualização. |

**Observações:** - `responsavel_id` deverá ser preenchido
automaticamente com o usuário autenticado. - A publicação direta
aplica-se aos animais cadastrados por administradores. - A publicação
começa oculta e só fica pública quando o fluxo de aprovação/liberação
alterar o estado. - A estrutura de quantidade depende da decisão sobre
ninhadas e grupos.

### 3.3 Tabela `fotos_animais`

**Finalidade:** armazenar uma ou mais referências de imagem por animal.

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Inteiro / UUID | Sim | Chave primária. |
| `animal_id` | Inteiro / UUID | Sim | FK para `animais.id`. |
| `arquivo_url` | Texto | Sim | Chave do arquivo no bucket privado; não armazena URL pública. |
| `ordem` | Inteiro | Sim | Ordem de exibição; padrão `0`. |
| `principal` | Booleano | Sim | Indica a foto principal; padrão `false`, com no máximo uma por animal. |
| `criado_em` | Data/hora | Sim | Data de inclusão. |

Cada animal pode ter várias fotos. Uma restrição única condicional impede
que mais de uma foto do mesmo animal seja marcada como principal. A ordem
de exibição é armazenada no campo `ordem`.

### 3.4 Tabela `analises_cadastros_animais`

**Finalidade:** registrar a decisão administrativa sobre cadastros
enviados por contribuintes.

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Inteiro / UUID | Sim | Chave primária. |
| `animal_id` | Inteiro / UUID | Sim | FK para `animais.id`. |
| `administrador_id` | Inteiro / UUID | Sim | FK protegida para `usuarios.id`; deve referenciar usuário com perfil `ADMINISTRADOR`. |
| `decisao` | Enum / Texto | Sim | `APROVADO` ou `REJEITADO`. |
| `justificativa` | Texto | Não | Justificativa da decisão, quando aplicável; pode ficar vazia. |
| `analisado_em` | Data/hora | Sim | Data/hora da análise. |

O modelo `AnaliseCadastroAnimal` mantém vários registros por animal para
preservar o histórico de reanálises. Animal e administrador são protegidos
contra exclusão enquanto houver decisões associadas. A validação do modelo
rejeita como administrador um usuário cujo perfil não seja `ADMINISTRADOR`.

### 3.5 Tabela `solicitacoes_adocao`

**Finalidade:** armazenar cada solicitação enviada por um interessado,
sem exigir conta de usuário.

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Inteiro / UUID | Sim | Chave primária. |
| `animal_id` | Inteiro / UUID | Sim | FK para `animais.id`. |
| `nome_interessado` | Texto | Sim | Nome do interessado. |
| `cpf_hash` | Texto (HMAC-SHA-256) | Sim | HMAC do CPF para consulta segura junto ao protocolo, conforme TEC-P08. |
| `cpf_criptografado` | Texto | Sim | CPF cifrado para exibição autorizada; não expor em rotas públicas. |
| `email_interessado` | E-mail | Não | Campo opcional enquanto o formulário completo não for definido. |
| `telefone_interessado` | Texto | Não | Campo opcional enquanto o formulário completo não for definido. |
| `protocolo` | UUID | Sim | Único; gerado pelo sistema. |
| `status` | Enum / Texto | Sim | `PENDENTE`, `EM_ANALISE`, `DEFERIDO`, `INDEFERIDO`. |
| `justificativa_indeferimento` | Texto | Condicional | Obrigatória quando `status = INDEFERIDO`. |
| `enviado_em` | Data/hora | Sim | Data/hora do envio. |
| `atualizado_em` | Data/hora | Sim | Data/hora da última atualização. |

O modelo `SolicitacaoAdocao` gera protocolo UUID único, inicia em
`PENDENTE`, preserva o vínculo com o animal e valida que o indeferimento
tenha justificativa. O CPF possui campos separados para HMAC de consulta
e valor criptografado, conforme TEC-P08; a implementação do fluxo de
consulta e da criptografia pertence às tarefas de serviço/API. O
formulário completo ainda precisa ser definido pela OMG, por isso e-mail
e telefone permanecem opcionais. Dados pessoais nunca devem ser expostos
em rotas públicas.

### 3.6 Tabela `moderacoes_animais`

**Finalidade:** manter o registro das ações administrativas de
moderação.

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Inteiro / UUID | Sim | Chave primária. |
| `animal_id` | Inteiro / UUID | Sim | FK para `animais.id`. |
| `administrador_id` | Inteiro / UUID | Sim | FK para `usuarios.id`; deve ser administrador. |
| `acao` | Enum / Texto | Sim | `OCULTAR` ou `REMOVER`. |
| `justificativa` | Texto | Sim | Motivo da moderação. |
| `realizado_em` | Data/hora | Sim | Data/hora da ação. |

O modelo `ModeracaoAnimal` mantém histórico de ocultações e remoções. As
referências ao animal e ao administrador são protegidas contra exclusão;
a validação exige perfil administrador e justificativa não vazia.

------------------------------------------------------------------------

## 4. Diagrama entidade-relacionamento

``` mermaid
erDiagram
    USUARIOS ||--o{ ANIMAIS : cadastra
    ANIMAIS ||--o{ FOTOS_ANIMAIS : possui
    ANIMAIS ||--o{ ANALISES_CADASTROS_ANIMAIS : recebe
    USUARIOS ||--o{ ANALISES_CADASTROS_ANIMAIS : realiza
    ANIMAIS ||--o{ SOLICITACOES_ADOCAO : recebe
    ANIMAIS ||--o{ MODERACOES_ANIMAIS : recebe
    USUARIOS ||--o{ MODERACOES_ANIMAIS : realiza

    USUARIOS {
        id id PK
        nome string
        email string UK
        senha_hash string
        perfil string
        endereco string
        telefone string
    }

    ANIMAIS {
        id id PK
        responsavel_id id FK
        tipo string
        sexo string
        idade_anos int
        idade_meses int
        vermifugado boolean
        castrado boolean
        quantidade_disponivel int
        status_cadastro string
        status_publicacao string
    }

    FOTOS_ANIMAIS {
        id id PK
        animal_id id FK
        arquivo_url string
        ordem int
        principal boolean
    }

    ANALISES_CADASTROS_ANIMAIS {
        id id PK
        animal_id id FK
        administrador_id id FK
        decisao string
        justificativa string
        analisado_em datetime
    }

    SOLICITACOES_ADOCAO {
        id id PK
        animal_id id FK
        nome_interessado string
        cpf_hash string
        cpf_criptografado string
        telefone_interessado string
        protocolo uuid UK
        status string
        justificativa_indeferimento string
        enviado_em datetime
    }

    MODERACOES_ANIMAIS {
        id id PK
        animal_id id FK
        administrador_id id FK
        acao string
        justificativa string
        realizado_em datetime
    }
```

------------------------------------------------------------------------

## 5. Restrições de integridade e autorização

| ID | Restrição | Aplicação |
| --- | --- | --- |
| BD-R01 | O e-mail do usuário deverá ser único. | `usuarios` |
| BD-R02 | Todo animal deverá possuir um responsável válido. | `animais.responsavel_id` |
| BD-R03 | O responsável deverá corresponder ao usuário que realizou o cadastro. | Cadastro de animais |
| BD-R04 | Toda solicitação deverá estar vinculada a um animal existente. | `solicitacoes_adocao.animal_id` |
| BD-R05 | O protocolo deverá ser único. | `solicitacoes_adocao.protocolo` |
| BD-R06 | Solicitação indeferida deverá possuir justificativa. | `solicitacoes_adocao` |
| BD-R07 | Apenas o responsável poderá gerenciar solicitações dos próprios animais. | Autorização |
| BD-R08 | Administrador não poderá alterar solicitações de animais cadastrados por contribuintes. | Autorização |
| BD-R09 | Administrador poderá consultar solicitações de animais de contribuintes somente em modo leitura. | Autorização |
| BD-R10 | Ações de moderação deverão ser realizadas por administrador e possuir justificativa. | `moderacoes_animais` |
| BD-R11 | Dados pessoais de interessados não poderão ser consultados publicamente. | Privacidade |
| BD-R12 | Moderar um anúncio não deverá conceder permissão para interferir no processo de adoção. | Autorização |

------------------------------------------------------------------------

## 6. Fluxos de gravação dos dados

### 6.1 Cadastro de animal por contribuinte

| Ordem | Operação | Tabela envolvida |
| --- | --- | --- |
| 1 | Criar o animal e associar o usuário autenticado. | `animais` |
| 2 | Registrar as fotos enviadas. | `fotos_animais` |
| 3 | Definir o cadastro como aguardando aprovação. | `animais` |
| 4 | Registrar a decisão do administrador. | `analises_cadastros_animais` |
| 5 | Atualizar o estado do cadastro/publicação conforme a decisão. | `animais` |

### 6.2 Cadastro de animal por administrador

| Ordem | Operação | Tabela envolvida |
| --- | --- | --- |
| 1 | Criar o animal com o administrador como responsável. | `animais` |
| 2 | Registrar as fotos enviadas. | `fotos_animais` |
| 3 | Definir o cadastro como aprovado e liberar a publicação. | `animais` |

### 6.3 Solicitação de adoção

| Ordem | Operação | Tabela envolvida |
| --- | --- | --- |
| 1 | Validar o animal selecionado. | `animais` |
| 2 | Gerar um protocolo único. | Aplicação |
| 3 | Registrar dados do interessado, animal, protocolo e status inicial. | `solicitacoes_adocao` |
| 4 | Definir status inicial como `PENDENTE`. | `solicitacoes_adocao` |

### 6.4 Análise de solicitação

| Ordem | Operação | Tabela envolvida |
| --- | --- | --- |
| 1 | Verificar se o usuário autenticado é responsável pelo animal. | `animais` / `usuarios` |
| 2 | Bloquear alterações quando administrador consultar animal de contribuinte. | Autorização |
| 3 | Validar justificativa caso o status seja `INDEFERIDO`. | `solicitacoes_adocao` |
| 4 | Atualizar status e justificativa. | `solicitacoes_adocao` |

### 6.5 Moderação de anúncio

| Ordem | Operação | Tabela envolvida |
| --- | --- | --- |
| 1 | Validar perfil administrativo. | `usuarios` |
| 2 | Registrar ação e justificativa. | `moderacoes_animais` |
| 3 | Atualizar estado de publicação do animal. | `animais` |
| 4 | Preservar as solicitações e a responsabilidade do usuário original. | `solicitacoes_adocao` / `animais` |

------------------------------------------------------------------------

## 7. Pontos pendentes que afetam a modelagem

| ID | Questão | Impacto possível |
| --- | --- | --- |
| BD-P01 | Cadastro de ninhadas e grupos não definido. | Pode exigir entidades para grupo e animal individual, além de adoções parciais. |
| BD-P02 | Quantidade de fotos não definida. | Define se `fotos_animais` será mantida ou se uma única imagem ficará em `animais`. |
| BD-P03 | Campos do formulário de adoção não definidos. | Pode exigir novos campos ou uma tabela de respostas. |
| BD-P04 | Rejeição e reenvio de cadastro não definidos. | Pode exigir histórico de versões e análises. |
| BD-P05 | Deferimento e conclusão não estão claramente separados. | Pode exigir status próprio e data de conclusão. |
| BD-P06 | Tratamento das demais solicitações após adoção não definido. | Pode exigir encerramento das solicitações restantes e registro do motivo. |
| BD-P07 | Histórico de alterações de status não especificado. | Pode exigir tabela `historicos_solicitacoes`. |
| BD-P08 | Prazo de retenção e descarte de dados pessoais ainda não definidos; proteção do CPF segue TEC-P08. | Definir política de retenção, descarte e revisão das chaves de proteção. |

------------------------------------------------------------------------

## 8. Recomendações antes da implementação física

1.  Validar com a OMG os pontos pendentes da seção 7.
2.  Confirmar os campos obrigatórios do formulário de adoção.
3.  Definir os estados e transições de animais e solicitações.
4.  Definir a política de retenção e descarte do CPF e dos demais dados pessoais.
5.  Confirmar se será necessário histórico de status e reanálises.
6.  Só então converter esta modelagem lógica em tabelas, migrations e
    relacionamentos específicos do banco escolhido.

------------------------------------------------------------------------

## 9. Limites da proposta

Esta é uma modelagem lógica inicial. Os nomes das tabelas e os tipos são
sugestões independentes de tecnologia. A estrutura definitiva deverá
considerar as decisões da OMG e as características do banco de dados
selecionado.
