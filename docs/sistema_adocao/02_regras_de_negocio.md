# Sistema de Adoção de Animais

> **Documento 02 · Regras de negócio**\
> Versão 1.1 · Revisão de estrutura e padronização em tabelas

------------------------------------------------------------------------

## 1. Objetivo

Este documento consolida as regras que determinam como a plataforma
deverá operar, especialmente quanto a perfis, cadastro e publicação de
animais, solicitações, análise, permissões e moderação.

## 2. Regras de negócio

### 2.1 Usuários e responsabilidades

| ID | Regra de negócio | Aplicação |
| --- | --- | --- |
| RN-001 | A plataforma terá os perfis de contribuinte e administrador para usuários autenticados. O interessado poderá utilizar a área pública sem conta. | Cadastro e acesso |
| RN-002 | O cadastro inicial de usuário exigirá nome, e-mail e senha. | Cadastro |
| RN-003 | Endereço e telefone poderão ser preenchidos posteriormente. | Perfil |
| RN-004 | O usuário que cadastrar um animal será automaticamente definido como seu responsável. | Cadastro de animais |
| RN-005 | O responsável pelo animal será quem conduzirá o processo de adoção correspondente. | Adoção |

### 2.2 Cadastro e publicação de animais

| ID | Regra de negócio | Aplicação |
| --- | --- | --- |
| RN-006 | Contribuintes e administradores poderão cadastrar animais para adoção. | Cadastro |
| RN-007 | O cadastro deverá conter as informações definidas para caracterização, saúde, cuidados, quantidade e localização do animal. | Cadastro |
| RN-008 | Animais cadastrados por contribuintes deverão passar pela aprovação de um administrador antes da publicação. | Aprovação |
| RN-009 | Animais cadastrados por administradores serão publicados diretamente, sem aprovação de outro administrador. | Publicação |
| RN-010 | O administrador poderá aceitar ou rejeitar cadastros enviados por contribuintes. | Aprovação |
| RN-011 | Animais não adotados permanecerão no sistema até serem adotados ou removidos pelo responsável. | Disponibilidade |
| RN-012 | A publicação pública deverá exibir somente animais liberados para divulgação. | Espaço público |

### 2.3 Solicitações de adoção

| ID | Regra de negócio | Aplicação |
| --- | --- | --- |
| RN-013 | O interessado poderá solicitar adoção sem criar conta. | Solicitação |
| RN-014 | Toda solicitação deverá estar vinculada ao animal escolhido pelo interessado. | Solicitação |
| RN-015 | O sistema permitirá que várias pessoas solicitem o mesmo animal simultaneamente. | Solicitação |
| RN-016 | Cada solicitação registrada receberá um código de protocolo único. | Protocolo |
| RN-017 | O acompanhamento da solicitação exigirá CPF e código de protocolo. | Consulta |
| RN-018 | Os dados dos interessados poderão ser acessados pelo administrador e pelo responsável pelo animal correspondente. | Privacidade e acesso |
| RN-019 | Os dados pessoais dos interessados não deverão ser apresentados na área pública. | Privacidade |

### 2.4 Análise e decisão das solicitações

| ID | Regra de negócio | Aplicação |
| --- | --- | --- |
| RN-020 | A solicitação deverá possuir um dos status: Pendente, Em análise, Deferido ou Indeferido. | Gestão |
| RN-021 | O responsável pelo animal será o único autorizado a conduzir a análise e alterar o status das solicitações de seus animais. | Autorização |
| RN-022 | O administrador poderá gerir solicitações somente dos animais que ele próprio cadastrou. | Autorização |
| RN-023 | Nos animais cadastrados por contribuintes, o administrador terá acesso somente para acompanhamento, sem alterar status ou decidir sobre os interessados. | Autorização |
| RN-024 | O indeferimento de uma solicitação exigirá justificativa registrada. | Decisão |
| RN-025 | O responsável pelo animal realizará o contato e a entrevista com o interessado por WhatsApp. | Contato |
| RN-026 | O sistema organizará e registrará as solicitações, mas não definirá os critérios de seleção do adotante. | Escopo |

### 2.5 Moderação

| ID | Regra de negócio | Aplicação |
| --- | --- | --- |
| RN-027 | O administrador poderá ocultar ou remover anúncios falsos ou inadequados cadastrados por contribuintes. | Moderação |
| RN-028 | Toda ação de ocultação ou remoção deverá possuir justificativa registrada. | Auditoria |
| RN-029 | A moderação do anúncio não transfere ao administrador a responsabilidade pela adoção. | Separação de responsabilidades |
| RN-030 | A moderação não autoriza o administrador a alterar, deferir ou indeferir solicitações de animais cadastrados por contribuintes. | Autorização |

### 2.6 Conclusão da adoção

| ID | Regra de negócio | Aplicação |
| --- | --- | --- |
| RN-031 | Quando a adoção for concluída, o animal deverá ser retirado do espaço público. | Conclusão |
| RN-032 | A retirada do anúncio será realizada pelo responsável pelo animal. | Conclusão |
| RN-033 | O administrador poderá retirar da área pública os anúncios que moderar, mas essa ação não representa decisão sobre a adoção. | Moderação |

------------------------------------------------------------------------

## 3. Status e transições

### 3.1 Status da solicitação

| Status | Significado | Responsável pela atualização |
| --- | --- | --- |
| **Pendente** | Solicitação recebida e aguardando análise. | Sistema, na criação |
| **Em análise** | Solicitação está sendo avaliada. | Responsável pelo animal |
| **Deferido** | Solicitação aprovada. | Responsável pelo animal |
| **Indeferido** | Solicitação recusada; exige justificativa. | Responsável pelo animal |

### 3.2 Fluxo de solicitação

``` mermaid
flowchart TD
    A[Interessado envia solicitação] --> B[Sistema gera protocolo]
    B --> C[Status: Pendente]
    C --> D[Responsável inicia análise]
    D --> E[Status: Em análise]
    E --> F{Decisão do responsável}
    F -->|Aprovar| G[Status: Deferido]
    F -->|Recusar| H[Registrar justificativa]
    H --> I[Status: Indeferido]
```

**Atenção:** o diagrama representa o fluxo dos status definidos. A
relação entre deferimento e conclusão efetiva da adoção ainda precisa
ser validada.

------------------------------------------------------------------------

## 4. Matriz de permissões

| Ação | Visitante / Interessado | Contribuinte | Administrador |
| --- | --- | --- | --- |
| Consultar animais publicados | Sim | Sim | Sim |
| Criar conta | Sim | — | Conta administrativa |
| Cadastrar animal | Não | Sim | Sim |
| Editar próprio animal | Não | Sim | Sim |
| Aprovar cadastro de contribuinte | Não | Não | Sim |
| Consultar solicitações dos próprios animais | Não | Sim | Sim |
| Alterar status de solicitações dos próprios animais | Não | Sim | Sim |
| Indeferir com justificativa | Não | Sim | Sim |
| Contatar interessados dos próprios animais | Não | Sim | Sim |
| Acompanhar solicitações de animais de contribuintes | Não | Não | Sim, somente leitura |
| Alterar solicitações de animais de contribuintes | Não | Não | **Não** |
| Moderar anúncio de contribuinte | Não | Não | Sim, com justificativa |
| Solicitar adoção | Sim | Não se aplica | Não se aplica |
| Consultar protocolo com CPF e código | Sim, se for o solicitante | Não se aplica | Não se aplica |

------------------------------------------------------------------------

## 5. Fluxos operacionais

### 5.1 Cadastro por contribuinte

| Etapa | Ação | Resultado esperado |
| --- | --- | --- |
| 1 | Contribuinte preenche o cadastro. | Dados do animal são enviados. |
| 2 | Sistema associa o usuário como responsável. | Responsável fica registrado automaticamente. |
| 3 | Sistema encaminha o cadastro para aprovação. | Animal aguarda análise e não é publicado. |
| 4 | Administrador analisa o cadastro. | Cadastro é aceito ou rejeitado. |
| 5 | Em caso de aprovação, sistema libera a publicação. | Animal fica disponível no espaço público. |

**Pendente:** definir se a rejeição exige justificativa e se o
contribuinte poderá corrigir e reenviar o cadastro.

### 5.2 Cadastro por administrador

| Etapa | Ação | Resultado esperado |
| --- | --- | --- |
| 1 | Administrador preenche o cadastro. | Dados do animal são enviados. |
| 2 | Sistema associa o administrador como responsável. | Responsável fica registrado automaticamente. |
| 3 | Sistema publica o animal diretamente. | Anúncio fica disponível no espaço público. |

### 5.3 Solicitação de adoção

| Etapa | Ação | Resultado esperado |
| --- | --- | --- |
| 1 | Interessado acessa o anúncio. | Visualiza os dados do animal. |
| 2 | Interessado preenche o formulário. | Dados necessários à avaliação são informados. |
| 3 | Interessado envia a solicitação. | Solicitação é registrada. |
| 4 | Sistema gera protocolo único. | Interessado recebe código para acompanhamento. |
| 5 | Sistema define status inicial. | Solicitação fica como Pendente. |
| 6 | Responsável consulta a solicitação. | Pode iniciar a análise e entrar em contato. |

### 5.4 Acompanhamento administrativo de animais de contribuintes

| Etapa | Ação | Resultado esperado |
| --- | --- | --- |
| 1 | Administrador consulta um contribuinte. | Visualiza os animais cadastrados por ele. |
| 2 | Administrador abre um animal. | Visualiza interessados e status das solicitações. |
| 3 | Administrador acompanha o processo. | Ações de alteração e decisão permanecem indisponíveis. |
| 4 | Se necessário, administrador modera o anúncio. | Ocultação ou remoção é registrada com justificativa. |

### 5.5 Conclusão da adoção

| Etapa | Ação | Resultado esperado |
| --- | --- | --- |
| 1 | Responsável confirma que a adoção foi concluída. | Processo é considerado concluído pelo responsável. |
| 2 | Responsável retira o animal do espaço público. | Animal deixa de aparecer na listagem pública. |

**Pendente:** definir se haverá uma etapa explícita de confirmação após
o status Deferido e como serão tratadas as demais solicitações abertas
para o mesmo animal.

------------------------------------------------------------------------

## 6. Decisões pendentes

| ID | Tema | Definição existente | Decisão necessária |
| --- | --- | --- | --- |
| PN-001 | Ninhadas e grupos | Quantidade de animais pode ser informada; tratamento não definido. | Definir se um cadastro representa um ou vários animais e se haverá adoção parcial. |
| PN-002 | Rejeição de cadastro | Administrador pode aceitar ou rejeitar. | Definir justificativa, edição e reenvio. |
| PN-003 | Deferimento e conclusão | Animal deve sair do espaço público quando a adoção for concluída. | Definir se deferimento representa conclusão ou se haverá confirmação posterior. |
| PN-004 | Solicitações simultâneas | Vários interessados podem solicitar o mesmo animal. | Definir o tratamento das demais solicitações após a conclusão. |
| PN-005 | Formulário de adoção | Deve coletar dados pessoais e informações para avaliação. | Definir campos obrigatórios e opcionais. |
| PN-006 | Estados do anúncio | Há aprovação, publicação, ocultação, remoção e adoção descritas. | Definir estados formais e transições. |
| PN-007 | Dados pessoais | Administrador e responsável podem acessar os dados dos interessados. | Definir exatamente quais dados cada perfil poderá visualizar. |
| PN-008 | Histórico | Justificativas de indeferimento e moderação devem ser registradas. | Definir necessidade de histórico completo de alterações de status e de cadastro. |

------------------------------------------------------------------------

## 7. Diretriz de implementação

As regras descritas nas seções 2 a 5 representam o comportamento
definido na documentação do projeto. Os itens da seção 6 devem ser
validados com a OMG. Não se deve implementar uma regra presumida para
substituir uma decisão ainda pendente.
