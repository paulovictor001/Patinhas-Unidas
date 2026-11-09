# Sistema de Adoção de Animais

> **Documento 01 · Especificação de requisitos**\
> Versão 1.1 · Revisão de estrutura e inclusão dos requisitos de
> interface

------------------------------------------------------------------------

## 1. Apresentação

Este documento especifica os requisitos funcionais e não funcionais da
plataforma de adoção de animais. Seu conteúdo foi organizado a partir da
documentação do projeto e complementado com requisitos de interface
necessários para materializar os fluxos descritos.

**Objetivo do sistema:** facilitar a divulgação de animais para adoção e
organizar as solicitações recebidas, distribuindo entre a OMG e a
população as atividades de cadastro, divulgação e condução dos processos
de adoção.

### 1.1 Perfis de acesso

| Perfil | Responsabilidade principal |
| --- | --- |
| **Visitante** | Consultar os animais publicados no espaço público. |
| **Interessado** | Enviar uma solicitação de adoção e acompanhar seu protocolo, sem criar conta. |
| **Contribuinte** | Cadastrar animais e conduzir a adoção dos animais que cadastrou. |
| **Administrador** | Gerenciar a plataforma, aprovar cadastros de contribuintes, moderar anúncios e acompanhar os processos desses contribuintes em modo somente leitura. Também conduz a adoção dos animais que cadastrou. |

------------------------------------------------------------------------

## 2. Requisitos funcionais

Os requisitos funcionais estão divididos por módulo para facilitar o
planejamento, a implementação e a validação.

### 2.1 Autenticação e usuários

### 2.1 Autenticação e usuários

A autenticação do sistema utilizará token JWT. O token de acesso (*access token*) será armazenado em um cookie com a flag `HttpOnly`. Essa decisão evita que o token seja guardado no `localStorage`, onde ficaria acessível a scripts executados no navegador (por exemplo, em ataques de XSS), e adiciona uma camada extra de segurança.

Quando o token de acesso expirar, o sistema utilizará um token de renovação (*refresh token*), com tempo de expiração maior, para emitir um novo token de acesso sem exigir novo login.

| ID | Requisito funcional | Ator |
| --- | --- | --- |
| RF-001 | O sistema deverá permitir a criação de conta informando nome, e-mail e senha. | Visitante |
| RF-002 | O sistema deverá permitir que usuários cadastrados realizem login. | Contribuinte / Administrador |
| RF-003 | O sistema deverá identificar o perfil do usuário autenticado e aplicar as permissões correspondentes. | Sistema |
| RF-004 | O sistema deverá permitir a consulta e atualização dos dados complementares do perfil, incluindo endereço e telefone. | Contribuinte / Administrador |
| RF-005 | O sistema deverá permitir que o administrador consulte a lista de contribuintes cadastrados. | Administrador |

### 2.2 Cadastro e gerenciamento de animais

| ID | Requisito funcional | Ator |
| --- | --- | --- |
| RF-006 | O sistema deverá permitir que contribuintes e administradores cadastrem animais para adoção. | Contribuinte / Administrador |
| RF-007 | O formulário deverá permitir informar tipo, sexo, idade em anos e meses, personalidade, condições físicas, doenças existentes, vermifugação, castração, quantidade disponível, descrição, foto e localização do animal. | Contribuinte / Administrador |
| RF-008 | O sistema deverá associar automaticamente o usuário autenticado como responsável pelo animal cadastrado. | Sistema |
| RF-009 | O sistema deverá permitir que o responsável atualize as informações dos animais que cadastrou. | Responsável |
| RF-010 | O sistema deverá permitir que o responsável retire da área pública um animal sob sua responsabilidade quando a adoção for concluída. | Responsável |
| RF-011 | O sistema deverá permitir que o administrador consulte os animais cadastrados por cada contribuinte. | Administrador |

### 2.3 Aprovação e moderação de anúncios

| ID | Requisito funcional | Ator |
| --- | --- | --- |
| RF-012 | O sistema deverá encaminhar os animais cadastrados por contribuintes para aprovação administrativa antes da publicação. | Sistema |
| RF-013 | O sistema deverá permitir que o administrador aprove ou rejeite cadastros de animais enviados por contribuintes. | Administrador |
| RF-014 | O sistema deverá publicar diretamente os animais cadastrados por administradores, sem exigir aprovação de outro administrador. | Sistema |
| RF-015 | O sistema deverá permitir que o administrador oculte ou remova anúncios falsos ou inadequados. | Administrador |
| RF-016 | O sistema deverá exigir o registro de justificativa nas ações de ocultação ou remoção de anúncios. | Administrador |
| RF-017 | O sistema deverá manter o anúncio fora do espaço público enquanto estiver aguardando aprovação, rejeitado, oculto, removido ou adotado. | Sistema |

### 2.4 Espaço público de adoção

| ID | Requisito funcional | Ator |
| --- | --- | --- |
| RF-018 | O sistema deverá disponibilizar uma área pública de adoção sem exigir autenticação. | Visitante |
| RF-019 | O sistema deverá listar os animais disponíveis para adoção. | Visitante |
| RF-020 | O sistema deverá apresentar fotos e características dos animais. | Visitante |
| RF-021 | O sistema deverá apresentar informações de saúde, cuidados e localização do animal. | Visitante |
| RF-022 | O sistema deverá disponibilizar uma página individual para cada animal publicado. | Visitante |
| RF-023 | O sistema deverá permitir que o visitante inicie uma solicitação de adoção a partir da página do animal. | Visitante |

### 2.5 Solicitações e protocolos de adoção

| ID | Requisito funcional | Ator |
| --- | --- | --- |
| RF-024 | O sistema deverá permitir o envio de solicitação de adoção sem criação de conta. | Interessado |
| RF-025 | O sistema deverá apresentar um formulário para coleta dos dados necessários à avaliação da solicitação. | Interessado |
| RF-026 | O sistema deverá registrar a solicitação e associá-la ao animal escolhido. | Sistema |
| RF-027 | O sistema deverá gerar um código de protocolo único para cada solicitação registrada. | Sistema |
| RF-028 | O sistema deverá permitir múltiplas solicitações simultâneas para o mesmo animal. | Sistema |
| RF-029 | O sistema deverá permitir que o interessado consulte sua solicitação informando CPF e código de protocolo. | Interessado |
| RF-030 | O sistema deverá apresentar, na consulta do protocolo, o código, o animal, a data de envio, o status e as informações disponíveis sobre o andamento. | Interessado |
| RF-031 | O sistema deverá apresentar a justificativa registrada quando uma solicitação for indeferida. | Interessado |

### 2.6 Gestão das solicitações

| ID | Requisito funcional | Ator |
| --- | --- | --- |
| RF-032 | O sistema deverá disponibilizar ao responsável uma área para visualizar as solicitações dos animais que cadastrou. | Responsável |
| RF-033 | O sistema deverá apresentar os dados dos interessados ao administrador e ao responsável pelo animal correspondente. | Sistema |
| RF-034 | O sistema deverá permitir filtrar solicitações por status. | Responsável |
| RF-035 | O sistema deverá permitir que o responsável altere o status das solicitações dos próprios animais. | Responsável |
| RF-036 | O sistema deverá exigir justificativa quando o responsável indeferir uma solicitação. | Responsável |
| RF-037 | O sistema deverá permitir que o responsável acesse o contato do interessado por WhatsApp. | Responsável |
| RF-038 | O sistema deverá permitir que o administrador acompanhe, em modo somente leitura, os interessados e os status das solicitações dos animais cadastrados por contribuintes. | Administrador |
| RF-039 | O sistema deverá impedir que o administrador altere solicitações de animais cadastrados por contribuintes. | Sistema |

### 2.7 Administração e acompanhamento geral

| ID | Requisito funcional | Ator |
| --- | --- | --- |
| RF-040 | O sistema deverá permitir que o administrador consulte os contribuintes, seus animais e as solicitações relacionadas. | Administrador |
| RF-041 | O sistema deverá permitir o gerenciamento geral de usuários e configurações da plataforma. | Administrador |
| RF-042 | O sistema deverá manter animais não adotados no sistema até que sejam adotados ou removidos pelo responsável. | Sistema |
| RF-043 | O sistema deverá retirar o animal do espaço público quando a adoção for concluída e confirmada pelo responsável. | Sistema |

------------------------------------------------------------------------

## 3. Requisitos funcionais de interface --- telas do frontend

Esta seção descreve o comportamento esperado das telas. Os requisitos
são funcionais porque especificam ações, informações e respostas que a
interface deverá oferecer. O layout visual definitivo poderá ser
definido posteriormente no projeto de interface.

### 3.1 Área pública

| ID | Tela | Requisito de interface |
| --- | --- | --- |
| RFI-001 | Página inicial | Apresentar a proposta da plataforma e direcionar o visitante para a área de animais disponíveis. |
| RFI-002 | Listagem de animais | Exibir os animais publicados em cards com foto, nome ou identificação, tipo, idade, sexo e localização, conforme os dados disponíveis. |
| RFI-003 | Listagem de animais | Disponibilizar navegação entre páginas ou mecanismo equivalente quando houver muitos anúncios. |
| RFI-004 | Listagem de animais | Permitir filtrar os animais por tipo e outros critérios que forem definidos para a busca. **Filtros adicionais a validar.** |
| RFI-005 | Detalhes do animal | Exibir as fotos, características, informações de saúde, descrição e localização do animal. |
| RFI-006 | Detalhes do animal | Apresentar uma ação visível para iniciar a solicitação de adoção. |
| RFI-007 | Solicitação de adoção | Apresentar formulário com os campos definidos pela OMG e indicar quais são obrigatórios. |
| RFI-008 | Solicitação de adoção | Validar os campos preenchidos e apresentar mensagens de erro próximas aos campos correspondentes. |
| RFI-009 | Confirmação da solicitação | Após o envio bem-sucedido, apresentar confirmação e o código de protocolo gerado. |
| RFI-010 | Consulta de protocolo | Apresentar campos para CPF e código de protocolo. |
| RFI-011 | Resultado da consulta | Apresentar animal relacionado, data do envio, status atual e justificativa de indeferimento, quando houver. |
| RFI-012 | Resultado da consulta | Informar quando os dados de consulta não forem válidos, sem revelar dados de outra solicitação. |

### 3.2 Autenticação e perfil

| ID | Tela | Requisito de interface |
| --- | --- | --- |
| RFI-013 | Cadastro | Disponibilizar campos de nome, e-mail e senha. |
| RFI-014 | Cadastro | Apresentar validação dos campos e retorno claro após a criação da conta. |
| RFI-015 | Login | Disponibilizar campos de e-mail e senha e apresentar retorno em caso de falha de autenticação. |
| RFI-016 | Perfil | Permitir visualizar e editar nome, endereço e telefone, respeitando os campos disponíveis para atualização. |
| RFI-017 | Área autenticada | Apresentar navegação e opções compatíveis com o perfil do usuário autenticado. |

### 3.3 Área do contribuinte e gestão dos próprios animais

| ID | Tela | Requisito de interface |
| --- | --- | --- |
| RFI-018 | Painel do contribuinte | Apresentar acesso aos animais cadastrados e às solicitações recebidas para esses animais. |
| RFI-019 | Meus animais | Listar os animais cadastrados pelo usuário e apresentar seus estados de cadastro/publicação. |
| RFI-020 | Cadastro de animal | Disponibilizar formulário com todos os campos previstos no requisito RF-007. |
| RFI-021 | Cadastro de animal | Permitir selecionar e enviar a foto do animal. |
| RFI-022 | Cadastro de animal | Informar que o cadastro de contribuinte ficará sujeito à aprovação antes da publicação. |
| RFI-023 | Edição de animal | Permitir ao responsável atualizar os dados do próprio animal. |
| RFI-024 | Solicitações recebidas | Listar as solicitações vinculadas aos animais do usuário. |
| RFI-025 | Solicitações recebidas | Exibir animal, data de envio, interessado e status, respeitando as permissões de acesso. |
| RFI-026 | Solicitações recebidas | Disponibilizar filtro por status. |
| RFI-027 | Detalhes da solicitação | Exibir os dados do interessado necessários à análise e ao contato. |
| RFI-028 | Detalhes da solicitação | Permitir alterar o status para os estados previstos no fluxo. |
| RFI-029 | Indeferimento | Solicitar e validar uma justificativa antes de concluir o indeferimento. |
| RFI-030 | Detalhes da solicitação | Disponibilizar acesso ao contato por WhatsApp quando houver telefone válido. |
| RFI-031 | Conclusão da adoção | Permitir ao responsável retirar o animal da área pública após a conclusão da adoção. |

### 3.4 Área administrativa

| ID | Tela | Requisito de interface |
| --- | --- | --- |
| RFI-032 | Painel administrativo | Apresentar atalhos para aprovação de cadastros, acompanhamento, moderação e gestão da plataforma. |
| RFI-033 | Aprovação de animais | Listar cadastros de contribuintes que aguardam análise. |
| RFI-034 | Aprovação de animais | Permitir consultar os dados completos do cadastro antes de decidir. |
| RFI-035 | Aprovação de animais | Disponibilizar ações para aprovar ou rejeitar o cadastro. |
| RFI-036 | Moderação | Listar ou localizar anúncios que possam exigir moderação. |
| RFI-037 | Moderação | Permitir ocultar ou remover anúncio e exigir justificativa para a ação. |
| RFI-038 | Contribuintes | Apresentar a lista de contribuintes cadastrados. |
| RFI-039 | Detalhes do contribuinte | Apresentar os animais cadastrados pelo contribuinte. |
| RFI-040 | Acompanhamento de adoções | Apresentar solicitações e status dos animais de contribuintes em modo somente leitura. |
| RFI-041 | Acompanhamento de adoções | Não apresentar ações de alteração de status ou contato que permitam ao administrador interferir na adoção de animal de contribuinte. |
| RFI-042 | Gestão administrativa | Disponibilizar funções de gerenciamento de usuários e configurações autorizadas ao administrador. |

------------------------------------------------------------------------

## 4. Requisitos não funcionais

> Os requisitos desta seção são recomendações de qualidade. Metas
> quantitativas e critérios técnicos ainda precisam ser validados com a
> OMG.

| ID | Categoria | Requisito não funcional |
| --- | --- | --- |
| RNF-001 | Usabilidade | O cadastro inicial deverá solicitar somente nome, e-mail e senha. |
| RNF-002 | Responsividade | As telas deverão se adaptar a dispositivos móveis, tablets e desktops. |
| RNF-003 | Acessibilidade | A interface deverá considerar contraste, navegação por teclado, rótulos de campos e textos compreensíveis. |
| RNF-004 | Segurança | As senhas deverão ser armazenadas utilizando mecanismo seguro de hash, nunca em texto puro. |
| RNF-005 | Autorização | As permissões deverão ser verificadas no servidor, além de refletidas na interface. |
| RNF-006 | Privacidade | Dados pessoais dos interessados não deverão ser exibidos publicamente. |
| RNF-007 | Proteção de consulta | A consulta de protocolo deverá validar CPF e protocolo em conjunto e possuir proteção contra tentativas automatizadas. |
| RNF-008 | Integridade | Cada solicitação deverá estar vinculada a um animal existente e possuir protocolo único. |
| RNF-009 | Rastreabilidade | Aprovações, rejeições e ações de moderação deverão registrar responsável, data e justificativa quando aplicável. |
| RNF-010 | Disponibilidade | A disponibilidade esperada deverá ser definida com a OMG. |
| RNF-011 | Desempenho | Listagens e páginas deverão manter desempenho adequado conforme o volume de anúncios crescer; metas precisam ser definidas. |
| RNF-012 | Compatibilidade | A aplicação deverá funcionar nos navegadores modernos definidos para suporte. |
| RNF-013 | Manutenibilidade | O sistema deverá ser organizado em módulos que facilitem manutenção e evolução. |


------------------------------------------------------------------------

## 5. Critérios de aceite essenciais

| ID | Cenário de validação | Resultado esperado |
| --- | --- | --- |
| CA-001 | Pessoa cria uma conta. | Conta criada com nome, e-mail e senha. |
| CA-002 | Contribuinte cadastra um animal. | Cadastro fica aguardando aprovação e não aparece publicamente. |
| CA-003 | Administrador aprova cadastro de contribuinte. | Animal aprovado fica apto à publicação. |
| CA-004 | Administrador cadastra animal próprio. | Animal é publicado diretamente. |
| CA-005 | Visitante acessa a área pública. | Consegue consultar animais publicados sem login. |
| CA-006 | Interessado envia solicitação. | Solicitação é registrada e recebe protocolo único. |
| CA-007 | Interessado consulta protocolo válido. | Sistema apresenta o andamento da solicitação correspondente. |
| CA-008 | Responsável gerencia solicitações. | Consegue operar somente solicitações dos próprios animais. |
| CA-009 | Responsável indefere solicitação. | Sistema exige justificativa. |
| CA-010 | Administrador acompanha animal de contribuinte. | Visualiza solicitações em modo somente leitura. |
| CA-011 | Administrador modera anúncio. | Ação exige justificativa e fica registrada. |
| CA-012 | Adoção é concluída. | Responsável consegue retirar o animal do espaço público. |

------------------------------------------------------------------------

## 6. Pendências de validação

| ID | Questão | Por que precisa ser definida |
| --- | --- | --- |
| PV-001 | Quais campos compõem o formulário de adoção? | O documento original não detalha todos os dados do interessado. |
| PV-002 | Como serão cadastradas ninhadas ou grupos? | A quantidade disponível foi mencionada, mas o comportamento de adoções parciais não foi definido. |
| PV-003 | Quais filtros estarão disponíveis na listagem pública? | O documento original não especifica filtros de busca. |
| PV-004 | A rejeição de cadastro exigirá justificativa? | A aprovação/rejeição foi definida, mas a justificativa não foi especificada. |
| PV-005 | Deferimento significa adoção concluída? | É necessário definir quando o animal deve sair da área pública. |
| PV-006 | O que acontece com as outras solicitações após uma adoção? | Várias pessoas podem solicitar o mesmo animal simultaneamente. |


------------------------------------------------------------------------

## 7. Controle de interpretação

Os requisitos RF descrevem funções da plataforma. Os requisitos RFI
detalham o comportamento das telas do frontend necessário para executar
essas funções. Os requisitos RNF descrevem qualidades e restrições
recomendadas. Itens identificados como pendentes não devem ser tratados
como decisões já aprovadas pela OMG.
