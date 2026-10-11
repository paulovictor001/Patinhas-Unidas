# Patinhas Unidas — Requisitos e Modificações do Sistema

## 1. Objetivo das alterações

O sistema atual do **Patinhas Unidas** será reorganizado para melhorar a estrutura do site, facilitar a navegação dos usuários e tornar o gerenciamento de conteúdo pelo CMS mais simples.

As principais mudanças são:

- Separar as áreas de **Adoção** e **Doação** em páginas próprias.
- Criar páginas mais detalhadas para o processo de adoção.
- Melhorar a apresentação dos animais disponíveis para adoção.
- Simplificar a estrutura do CMS.
- Permitir maior controle do conteúdo da página inicial pelo usuário.
- Adicionar filtros e informações adicionais aos animais.
- Integrar o formulário de adoção com o WhatsApp do Patinhas Unidas.

---

# 2. Estrutura atual da página inicial

Atualmente, a página inicial possui 9 seções:

1. Hero
2. Quem Somos
3. Objetivos
4. Trabalhos
5. Adoção
6. Doação
7. Transparência
8. Contato
9. Footer

## 2.1. Nova estrutura da página inicial

As seções de **Adoção** e **Doação** deixarão de ser seções completas da página inicial e passarão a possuir páginas próprias.

A página inicial continuará sendo composta pelas seguintes seções:

1. Hero
2. Quem Somos
3. Objetivos
4. Trabalhos
5. Transparência
6. Contato
7. Footer

---

# 3. Páginas de adoção

A área de adoção deverá ser composta por três etapas principais.

## 3.1. Página de animais disponíveis para adoção

Esta página deverá apresentar os animais disponíveis para adoção.

### Filtros

O usuário deverá conseguir filtrar os animais por:

- Espécie
  - Gato
  - Cachorro
- Sexo
- Idade
  - Anos
  - Meses
- Nome

### Informações dos animais

Cada animal deverá possuir informações suficientes para ser identificado e apresentado ao usuário.

O cadastro do animal no CMS deverá possuir:

- Código único
- Nome
- Espécie
- Sexo
- Idade
- Raça
- Data de registro do animal
- Informação relacionada à página de voluntário, conforme estrutura definida no sistema

### Código único

Cada animal deverá receber automaticamente um **código numérico único de 6 dígitos** no momento do cadastro.

Esse código deverá ser gerado automaticamente pelo sistema e não deverá depender de preenchimento manual do usuário.

---

# 4. Página de detalhes do animal

Cada animal deverá possuir uma página própria com seus detalhes.

Arquivo atualmente relacionado:

`patinhas-unidas/patinhas-unidas/src/pages/AnimalPage.tsx`

## 4.1. Layout desktop

No desktop:

- A imagem do animal deverá ficar no lado esquerdo.
- As informações deverão ficar no lado direito.
- A imagem deverá ocupar um espaço um pouco maior para dar maior destaque ao animal.

## 4.2. Layout mobile

No celular:

- A imagem deverá aparecer na parte superior.
- As informações deverão aparecer abaixo da imagem.

## 4.3. Elementos da página

A página de detalhes deverá conter:

- Imagem do animal
- Nome
- Código único
- Espécie
- Sexo
- Idade
- Raça
- Outras informações cadastradas no CMS
- Botão para iniciar o processo de adoção
- Botão de compartilhar

O botão de adoção deverá levar o usuário para a página de adoção/formulário.

---

# 5. Página de adoção

A página de adoção será responsável por explicar o processo e coletar os dados do interessado.

Ela deverá possuir duas seções principais.

## 5.1. Seção — Como funciona o processo de adoção

Esta seção deverá explicar ao usuário como funciona o processo de adoção.

O conteúdo deverá ser gerenciável pelo CMS.

## 5.2. Seção — Formulário de adoção

A página deverá possuir um formulário para o interessado preencher seus dados.

Após o preenchimento, o formulário deverá enviar uma mensagem para o **WhatsApp do Patinhas Unidas**.

A mensagem deverá ser:

- Formatada automaticamente.
- Gerada a partir dos dados preenchidos pelo usuário.
- Associada ao animal que o usuário selecionou para adoção.

---

# 6. Fluxo de adoção

O fluxo principal deverá funcionar da seguinte forma:

```text
Página de animais disponíveis
        ↓
Usuário escolhe um animal
        ↓
Página de detalhes do animal
        ↓
Usuário decide prosseguir com a adoção
        ↓
Página de adoção
        ↓
Informações sobre o processo
        ↓
Formulário de adoção
        ↓
Dados enviados para o WhatsApp
        ↓
Mensagem formatada com os dados da solicitação
```

## Caso de uso

1. O usuário acessa a página com os animais disponíveis.
2. O usuário utiliza os filtros, se necessário.
3. O usuário se interessa por determinado animal.
4. O usuário acessa a página de detalhes desse animal.
5. O usuário visualiza as informações do animal.
6. O usuário clica no botão para prosseguir com a adoção.
7. O usuário é redirecionado para a página de adoção.
8. O usuário visualiza as informações sobre o processo.
9. O usuário preenche o formulário.
10. O sistema gera uma mensagem formatada.
11. A mensagem é enviada/redirecionada para o WhatsApp do Patinhas Unidas.

---

# 7. Página de doação

A página de doação será independente da página inicial e deverá apresentar informações detalhadas sobre como o usuário pode ajudar.

## Seções

### 7.1. Como sua doação ajuda

Seção destinada a explicar como as doações contribuem para os cuidados e manutenção dos animais.

O conteúdo deverá ser gerenciável pelo CMS.

### 7.2. Como fazer uma doação

Deverá explicar as formas disponíveis para realizar uma doação.

Existem dois tipos principais:

- Doação em dinheiro.
- Doação de recursos necessários para os cuidados dos animais.

### 7.3. Transparência

Deverá existir uma seção explicando como os recursos recebidos através das doações são utilizados.

O objetivo é proporcionar transparência ao doador.

### 7.4. PIX

A página deverá possuir uma seção específica para a doação via PIX.

Essa seção deverá apresentar:

- QR Code do PIX.
- Chave PIX para doação.

---

# 8. Modificações no CMS

## 8.1. Problema atual

Atualmente, o conteúdo gerenciado pelo usuário possui uma estrutura considerada muito complicada.

A organização atual pode confundir o usuário responsável pelo gerenciamento do conteúdo.

## 8.2. Nova abordagem

O CMS deverá utilizar uma estrutura mais simples, organizada por páginas e seções.

O usuário deverá conseguir identificar facilmente qual conteúdo está sendo editado.

---

# 9. CMS — Página inicial

O conteúdo da página inicial deverá ser gerenciado por seções.

O usuário deverá conseguir definir o conteúdo de cada seção individualmente.

Cada seção deverá possuir seus próprios campos e estruturas relacionadas.

## Seções gerenciáveis

### Hero

O usuário deverá conseguir gerenciar:

- Conteúdo do Hero.
- Imagens.
- Links, quando necessários.

O Hero deverá possuir um **carrossel de imagens**.

Cada item do carrossel poderá possuir um link para redirecionar o usuário, caso seja necessário.

### Quem Somos

A seção deverá possuir:

- Texto de descrição no lado esquerdo.
- Imagem no lado direito.
- Imagem definida pelo usuário através do CMS.

### Objetivos

O conteúdo deverá ser gerenciado pelo CMS.

### Trabalhos

O conteúdo deverá ser gerenciado pelo CMS.

### Transparência

O conteúdo deverá ser gerenciado pelo CMS.

### Contato

O conteúdo deverá ser gerenciado pelo CMS.

### Footer

O conteúdo deverá ser gerenciado pelo CMS.

---

# 10. CMS — Animais para adoção

O cadastro dos animais deverá ser estruturado para facilitar o gerenciamento.

Cada animal deverá possuir, no mínimo:

- Código único automático de 6 dígitos numéricos.
- Nome.
- Espécie.
- Sexo.
- Idade.
- Unidade da idade:
  - Anos
  - Meses
- Raça.
- Data de registro.
- Imagem.
- Informações adicionais necessárias para a página de detalhes.
- Informação relacionada à página/fluxo de voluntário, conforme definição do sistema.

## Código do animal

Regra:

```text
Ao criar um novo animal
        ↓
Sistema gera automaticamente
um código numérico de 6 dígitos
        ↓
Código fica associado permanentemente ao animal
```

O código não deve ser preenchido manualmente pelo usuário.

---

# 11. Página/Seção "Por que adotar?"

A área de adoção deverá possuir uma seção chamada **"Por que adotar?"**.

Essa seção deverá apresentar argumentos/informações que incentivem o usuário a considerar a adoção.

O conteúdo deverá ser gerenciável pelo CMS quando fizer parte do conteúdo institucional.

---

# 12. Compartilhamento

A página de detalhes do animal deverá possuir um **botão de compartilhar**.

O objetivo é permitir que o usuário compartilhe facilmente o animal com outras pessoas.

O compartilhamento deverá utilizar a URL da página específica daquele animal.

---

# 13. Requisitos de responsividade

As páginas deverão funcionar adequadamente em:

- Desktop
- Tablet
- Celular

## Página de detalhes do animal

### Desktop

```text
┌─────────────────────────────────────────────┐
│                                             │
│       IMAGEM          INFORMAÇÕES           │
│       DO ANIMAL       DO ANIMAL             │
│       (maior)                                │
│                                             │
└─────────────────────────────────────────────┘
```

### Mobile

```text
┌──────────────────────┐
│                      │
│   IMAGEM DO ANIMAL   │
│                      │
├──────────────────────┤
│                      │
│  INFORMAÇÕES         │
│  DO ANIMAL           │
│                      │
└──────────────────────┘
```

---

# 14. Resumo das alterações

## Site

- Remover Adoção da estrutura principal da Home.
- Remover Doação da estrutura principal da Home.
- Criar página própria de Adoção.
- Criar página própria de Doação.
- Criar página de listagem dos animais.
- Criar página individual para cada animal.
- Criar página com informações e formulário de adoção.
- Integrar formulário de adoção com WhatsApp.
- Adicionar filtros aos animais.
- Adicionar botão de compartilhamento.
- Melhorar layout da página de detalhes do animal.
- Alterar seção Quem Somos.
- Transformar Hero em carrossel.

## CMS

- Simplificar a estrutura de gerenciamento.
- Organizar conteúdo por páginas e seções.
- Permitir gerenciamento individual das seções da Home.
- Permitir definição da imagem da seção Quem Somos.
- Permitir gerenciamento do carrossel do Hero.
- Adicionar código automático de 6 dígitos aos animais.
- Adicionar raça ao cadastro dos animais.
- Adicionar data de registro.
- Adicionar filtros necessários aos animais.
- Estruturar conteúdos das novas páginas.

---

# 15. Fluxo geral do novo sistema

```text
                         HOME
                          │
          ┌───────────────┴───────────────┐
          │                               │
       ADOÇÃO                          DOAÇÃO
          │                               │
          ↓                               ↓
 Lista de animais                 Como a doação ajuda
          │                               │
          ↓                               ↓
 Detalhes do animal               Como doar
          │                               │
          ↓                               ↓
 Processo + formulário            Transparência
          │                               │
          ↓                               ↓
 WhatsApp                         QR Code + PIX
```

# 16. Diretriz para implementação

A implementação deverá preservar a arquitetura existente sempre que possível, realizando as alterações necessárias para atender aos requisitos acima.

Antes de modificar componentes existentes, verificar:

1. Como a estrutura atual do CMS está organizada.
2. Como as páginas atuais consomem os dados do CMS.
3. Quais componentes podem ser reutilizados.
4. Quais componentes precisam ser criados.
5. Como funciona atualmente o cadastro dos animais.
6. Como o roteamento das páginas está implementado.
7. Como o WhatsApp deverá receber os dados do formulário.
8. Como os conteúdos das novas páginas serão modelados no CMS.

**Importante:** não alterar funcionalidades existentes sem necessidade. As novas funcionalidades devem ser integradas à arquitetura atual do projeto.