# Sistema de Adoção de Animais

## 1. Objetivo do sistema

O sistema tem como objetivo facilitar e centralizar o processo de
divulgação e adoção de animais, permitindo que a população participe
ativamente do cadastro de animais que precisam de um novo lar.

Atualmente, o processo de disponibilização de animais para adoção pode
exigir que a população entre em contato diretamente com a OMG para
solicitar o cadastro. A proposta é descentralizar essa atividade,
permitindo que qualquer pessoa possa criar uma conta e cadastrar animais
para adoção diretamente na plataforma.

Dessa forma, o trabalho de divulgação dos animais passa a ser
compartilhado entre a OMG e a população, reduzindo atividades
operacionais e evitando que a equipe precise realizar manualmente
cadastros que poderiam ser feitos pelos próprios responsáveis pelos
animais.

## 2. Perfis de usuários

O sistema contará inicialmente com três perfis de usuários.

### 2.1. Contribuinte

É a pessoa responsável por cadastrar e disponibilizar animais para
adoção.

**Funcionalidades:** - Criar uma conta na plataforma. - Cadastrar
animais para adoção. - Adicionar fotos e informações dos animais. -
Informar o local onde o animal se encontra. - Informar seus dados de
contato. - Acompanhar os pedidos de adoção relacionados aos animais
cadastrados. - Atualizar as informações dos animais cadastrados.

### 2.2. Interessado em adoção

É a pessoa que deseja adotar um dos animais disponibilizados na
plataforma.

**Funcionalidades:** - Visualizar os animais disponíveis para adoção. -
Consultar informações e características dos animais. - Solicitar a
adoção sem precisar criar uma conta. - Preencher o formulário de
solicitação de adoção. - Acompanhar o andamento da solicitação por meio
de um código de protocolo. - Consultar o resultado da análise do pedido.

### 2.3. Administrador

É o responsável pela gestão da plataforma, cadastro de animais própios para adoção e pela administração dos
processos de adoção.

**Funcionalidades:** - Gerenciar os animais cadastrados e tambem cadastrar os própios animais. - Visualizar e
gerenciar a fila de solicitações de adoção. - Analisar os pedidos de
adoção. Analisar e aprovar os pedidos de cadastro de animais. - Aprovar ou indeferir solicitações. - Informar justificativas
para pedidos indeferidos. - Alterar o status das solicitações. -
Consultar informações dos interessados e dos responsáveis pelos
animais. - Entrar em contato com os interessados por meio do WhatsApp.

## 3. Cadastro e autenticação de usuários

Para facilitar a participação da população, o processo de criação de
contas deverá ser simples e exigir inicialmente apenas três informações:

-   Nome;
-   E-mail;
-   Senha.

As demais informações pessoais poderão ser preenchidas posteriormente,
conforme a necessidade de utilização da plataforma.

**Informações complementares do perfil:** - Endereço; - Número de
telefone.

O objetivo é reduzir a quantidade de informações exigidas durante o
primeiro acesso, facilitando o cadastro de novos contribuintes.

## 4. Cadastro de animais para adoção

Os usuários cadastrados poderão registrar animais para adoção,
preenchendo um formulário com as informações necessárias para apresentar
o animal aos interessados.

### 4.1. Saúde e cuidados

Informações relacionadas à saúde e aos cuidados do animal:

-   Vermifugado: sim ou não;
-   Castrado: sim ou não;
-   Condições físicas;
-   Doenças existentes.

### 4.2. Características do animal

Informações que ajudam os interessados a conhecer melhor o animal:

-   Personalidade;
-   Idade em anos e meses;
-   Sexo:
    -   Macho;
    -   Fêmea.

### 4.3. Informações gerais e de adoção

-   Tipo de animal:
    -   Gato;
    -   Cachorro.
-   Quantidade de animais disponíveis para adoção;
-   Descrição resumida;
-   Foto do animal;
-   Local onde o animal se encontra;
-   Responsável pelo animal (usuário que realizou o cadastro).

O responsável pelo cadastro deverá ser automaticamente associado ao
animal, permitindo identificar quem está cuidando dele e facilitar o
contato durante o processo de adoção.

## 5. Espaço público de adoção

A plataforma contará com uma área pública destinada à divulgação dos
animais disponíveis para adoção.

Essa área poderá ser acessada por qualquer pessoa, sem necessidade de
autenticação.

**Funcionalidades:** - Listagem dos animais disponíveis; - Exibição de
fotos; - Apresentação das características dos animais; - Informações
sobre saúde e cuidados; - Localização do animal; - Acesso à página
individual de cada animal; - Opção para iniciar uma solicitação de
adoção.

O objetivo é tornar a divulgação dos animais mais acessível, permitindo
que qualquer pessoa interessada encontre animais disponíveis e conheça
suas características antes de iniciar o processo de adoção.

## 6. Processo de adoção

O processo de adoção foi planejado para não exigir que o interessado
crie uma conta na plataforma. Essa decisão busca reduzir etapas e
facilitar o acesso ao serviço.

### 6.1. Solicitação de adoção

O interessado deverá acessar a página do animal desejado e selecionar a
opção para solicitar a adoção.

Em seguida, será apresentado um formulário para preenchimento das
informações pessoais e dos dados necessários para avaliação da
solicitação.

Após o envio:

1.  O sistema registrará a solicitação de adoção.
2.  Será gerado um código de protocolo único.
3.  A solicitação será adicionada à fila de adoções.
4.  O administrador poderá visualizar e iniciar a análise do pedido.

### 6.2. Status das solicitações

Cada solicitação terá um dos quatro estados abaixo:

  Status       Descrição
  ------------ ---------------------------------------------------------
  Pendente     Solicitação recebida e aguardando análise.
  Em análise   Solicitação que está sendo avaliada pelo administrador.
  Deferido     Solicitação aprovada.
  Indeferido   Solicitação recusada, com justificativa obrigatória.

### 6.3. Acompanhamento da solicitação

O interessado poderá acompanhar o andamento do pedido sem precisar criar
uma conta.

Para isso, haverá uma página específica de consulta de protocolo.

O interessado deverá informar:

-   CPF;
-   Código de protocolo da solicitação.

Após a validação das informações, o sistema deverá direcioná-lo para uma
página contendo os dados e o andamento da solicitação de adoção.

Nessa página, poderão ser apresentados: - Código de protocolo; - Animal
relacionado à solicitação; - Data de envio; - Status atual; -
Informações sobre o andamento da análise; - Justificativa, caso o pedido
seja indeferido.

### 6.4. Administração da fila de adoções

O administrador terá acesso a uma área específica para gerenciar as
solicitações recebidas.

Nessa área, poderá:

-   Visualizar todas as solicitações;
-   Consultar os dados dos interessados;
-   Identificar o animal relacionado a cada pedido;
-   Filtrar solicitações por status;
-   Alterar o status dos pedidos;
-   Aprovar ou indeferir solicitações;
-   Registrar justificativas para indeferimentos;
-   Entrar em contato com os interessados por WhatsApp.

O objetivo é centralizar o gerenciamento das adoções, permitindo que a
equipe acompanhe os pedidos e organize o processo de seleção dos
interessados.

## 7. Resumo dos módulos do sistema

A estrutura funcional inicial poderá ser dividida nos seguintes módulos:

  -----------------------------------------------------------------------
  Módulo                              Responsabilidade
  ----------------------------------- -----------------------------------
  Autenticação                        Cadastro, login e gerenciamento de
                                      usuários.

  Perfil do usuário                   Gerenciamento dos dados pessoais
                                      dos contribuintes.

  Cadastro de animais                 Registro e gerenciamento dos
                                      animais disponíveis.

  Espaço público                      Divulgação dos animais para a
                                      população.

  Solicitações de adoção              Registro dos interessados em
                                      adotar.

  Protocolos                          Geração e consulta dos protocolos
                                      de adoção.

  Gestão de adoções                   Administração e análise dos
                                      pedidos.

  Administração                       Gerenciamento geral da plataforma.
  -----------------------------------------------------------------------

## 8. Fluxo geral do sistema

### Cadastro e divulgação dos animais

1.  O contribuinte cria uma conta e cadastra um animal.
2.  O sistema registra as informações do animal.
3.  O animal é disponibilizado no espaço público, conforme as regras de
    publicação que serão definidas com a OMG.

### Processo de adoção

1.  O interessado visualiza os animais disponíveis.
2.  Escolhe um animal e preenche o formulário de adoção.
3.  O sistema registra a solicitação e gera um código de protocolo.
4.  O administrador analisa a solicitação e atualiza seu status.
5.  O interessado acompanha o andamento utilizando o CPF e o código de
    protocolo.

O resultado da análise poderá ser **deferido** (aprovado) ou
**indeferido** (recusado).

## 9. Pontos que precisam ser definidos com as partes interessadas

**Definição pendente:** o processo de adoção ainda não está totalmente
especificado. Algumas regras precisam ser discutidas e validadas com a
equipe da OMG antes do desenvolvimento definitivo.

Sugestões de pontos para a reunião:

1.  **Aprovação dos animais:** os animais cadastrados pela população
    serão publicados automaticamente ou precisarão passar por uma
    aprovação da OMG?
    R: os administradores vão analisar o cadastro podendo aceitar ou não
2.  **Quantidade de interessados:** será permitido que várias pessoas
    solicitem a adoção do mesmo animal simultaneamente?
    R: Sim será permitido varios interessados simultaneamente
3.  **Critérios de adoção:** quais critérios serão utilizados para
    aprovar ou indeferir uma solicitação?
    R: Em relação a isso, os administradores vão entrar  em contato com o interessado pelo whatsapp para fazer a entrevista e dar preseguimento ao processo de adoção, então o sistema não é responsavel por definir esses criterios, ele vai servir mais como uma forma de organizar  os processos
4.  **Responsável pela adoção:** a OMG será responsável por todo o
    processo ou o contribuinte também participará da seleção?
    A OMG ficara responsavel pelo processo relacionado a os animais que ela cadastrou, ja os outros animais quem vai ser responsavel são os outros usuários, os adms so vão poder monitorar sem interferir
5.  **Contato com interessados:** o contato será feito exclusivamente
    pela OMG ou também pelo responsável pelo animal?
    cada um fica responsavel pelo seu animal
6.  **Finalização da adoção:** quando uma adoção for aprovada, o animal
    deverá ser automaticamente retirado do espaço público?
    sim, devera ser removido
7.  **Múltiplos animais:** como será tratado o cadastro de ninhadas ou
    grupos de animais disponíveis para adoção?
    não esta definido
8.  **Segurança:** quais informações pessoais poderão ser exibidas e
    quem terá acesso aos dados dos interessados?
    quem terá acesso são os adms e os usuários que colocaram os animais para a adoção
9.  **Animais não adotados:** como será feita a atualização de animais
    que deixaram de estar disponíveis?
    não deixaram de estar disponiveis, eles vão ficar no sistema ate serem adotados ou removidos pelo responsavel
10. **Denúncias e moderação:** como a OMG poderá lidar com cadastros
    falsos, informações incorretas ou anúncios inadequados?
    cada cadastro feito por um usuário sera avaliado, sendo aceito ou não

## 10. Considerações finais

A proposta é desenvolver uma plataforma que facilite o acesso da
população ao serviço de adoção de animais, distribuindo entre a OMG e os
cidadãos a responsabilidade pela divulgação dos animais.

O sistema deverá priorizar a simplicidade no cadastro, a acessibilidade
do espaço público e a organização dos processos de adoção.

A documentação apresentada representa uma primeira versão dos requisitos
funcionais do projeto. Algumas funcionalidades e regras de negócio ainda
dependem de validação com as partes interessadas.

## 11. Próximas etapas recomendadas

Antes de iniciar o desenvolvimento, recomenda-se transformar esta
documentação em três artefatos complementares:

1.  **Requisitos funcionais e não funcionais:** especificar exatamente o
    que o sistema deve fazer e quais restrições deverá atender.
2.  **Regras de negócio:** definir as condições para cadastro,
    publicação, análise e conclusão das adoções.
3.  **Modelagem do banco de dados:** definir as entidades e seus
    relacionamentos, principalmente usuários, animais, solicitações e
    protocolos.

Essas etapas ajudam a reduzir retrabalho, especialmente porque o fluxo
de adoção ainda depende de decisões da OMG.
