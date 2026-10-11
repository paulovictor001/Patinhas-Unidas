# Manual do Usuário — Patinhas Unidas

> Documento destinado ao cliente: explica o intuito do sistema, as páginas do
> site, como utilizá-las, como funcionam a adoção e a doação, e como gerenciar
> os conteúdos pelo painel administrativo.
>
> Contatos, chaves Pix e links abaixo aparecem como exemplos
> (ex.: `(00) 00000-0000`, `contato@exemplo.org`, `chave-pix-exemplo`) —
> substitua pelos dados reais da instituição.

---

## 1. Intuito do sistema

O sistema da **Patinhas Unidas** é composto por duas partes:

| Parte | Para quem | Para quê |
|---|---|---|
| **Site** | Visitantes (possíveis adotantes e doadores) | Apresentar a instituição, divulgar os animais disponíveis, conduzir o pedido de adoção pelo WhatsApp e receber doações via Pix |
| **Painel de conteúdo (CMS)** | Equipe da Patinhas Unidas | Cadastrar animais, editar textos, trocar fotos e atualizar contatos **sem precisar de programador** |

Não há cadastro de usuários, login de visitantes nem pagamento dentro do
site: o pedido de adoção chega como mensagem pronta no **WhatsApp** da
instituição, e a doação é feita pelo **Pix** (QR Code ou chave copiada).

---

## 2. Páginas do site

O menu principal tem: **Início · Quem Somos · Objetivos · Trabalhos ·
Adoção · Doação · Transparência · Contato**.

### 2.1. Início (`/`)

Página de apresentação da instituição, dividida em blocos:

- **Topo (carrossel de imagens)** — apresentação visual em tela cheia, com
  troca automática de imagens.
- **Quem somos** — texto institucional ao lado da foto da equipe/abrigo,
  seguido de cartões com informações (ex.: missão, valores).
- **Objetivos** — lista do que a instituição busca alcançar.
- **Trabalhos** — cartões descrevendo as frentes de atuação (resgates,
  feiras de adoção, campanhas etc.).
- **Cartões de acesso rápido** — dois atalhos em destaque: **ver animais
  para adoção** e **fazer uma doação**.
- **Transparência / Como utilizamos as doações** — explica onde o dinheiro
  doado é aplicado + prestação de contas.
- **Contato** — canais de comunicação (WhatsApp, telefone, e-mail,
  Instagram).
- **Rodapé** — resumo institucional, chave Pix e direitos autorais.

### 2.2. Adoção — lista de animais (`/animais`)

Vitrine dos animais disponíveis:

- **Filtros**: por espécie (cachorro/gato), por sexo (macho/fêmea) e por
  faixa de idade (unidade: anos ou meses).
- **Busca**: por nome ou pelo **código de 6 dígitos** do animal.
- **Cartão de cada animal**: foto, nome, código, raça e informações
  básicas; clicar abre a página do animal.
- **Seção “Por que adotar?”** — texto de conscientização sobre adoção
  responsável.

### 2.3. Página do animal (`/animal/:id`)

Detalhes de um animal específico:

- Foto, nome, código, raça, idade, sexo, personalidade, condição física,
  saúde, castração, vermifugação e descrição.
- Botão **compartilhar** (envia o link do animal para outras pessoas).
- Botão **“Quero adotar”**, que leva ao formulário de adoção.
- Nota de rodapé sobre o processo de adoção.

### 2.4. Adotar (`/animal/:id/adotar`)

Página do pedido de adoção, com duas partes:

1. **Processo de adoção** — etapas numeradas explicando como funciona
   (preencher o formulário, conversa pelo WhatsApp, análise do perfil,
   assinatura do Termo de Adoção Responsável).
2. **Formulário** — dados do interessado (ver item 4, Fluxo de adoção).

### 2.5. Doação (`/doacao`)

- **Formas de ajudar** — cartões explicando doação em dinheiro e doação de
  recursos/materiais.
- **Passo a passo “Como doar”** — etapas numeradas.
- **Quadro do Pix** — QR Code gerado automaticamente a partir da chave
  cadastrada, chave em destaque, botão **“Copiar chave”** e botão
  **“Doar pelo WhatsApp”**.
- **Como utilizamos as doações** — transparência sobre o destino dos
  recursos.

---

## 3. Como utilizar cada página (passo a passo do visitante)

### Ver animais e adotar

1. No menu, clique em **Adoção**.
2. Use os filtros (espécie, sexo, idade) ou digite nome/código na busca.
3. Clique no animal para ver os detalhes.
4. Clique em **“Quero adotar”**.
5. Leia as etapas do processo e preencha o formulário.
6. Clique em **“Enviar pelo WhatsApp”** — o WhatsApp abre com a mensagem
   pronta; basta enviar.
7. Aguarde o contato da equipe, que vai analisar o perfil e dar
   continuidade (inclusive com o Termo de Adoção Responsável).

### Doar

1. No menu, clique em **Doação**.
2. Leia as formas de ajudar e o passo a passo.
3. Para doar em dinheiro: escaneie o **QR Code** com o app do banco, ou
   clique em **“Copiar chave”** e cole no app do banco.
4. Para combinar outro tipo de ajuda, clique em **“Doar pelo WhatsApp”**.

### Falar com a instituição

- Use os canais da seção **Contato** (página inicial): WhatsApp, telefone,
  e-mail ou Instagram.
- Na página de um animal, use **compartilhar** para divulgar aquele animal.

---

## 4. Fluxo de adoção (detalhado)

```
Visitante                          Site / WhatsApp                      Equipe
   |                                    |                                   |
   |-- escolhe o animal (/animais) ----->|                                   |
   |-- abre a página do animal --------->|                                   |
   |-- clica "Quero adotar" ------------>|                                   |
   |-- lê o processo e preenche o        |                                   |
   |   formulário (nome completo,        |                                   |
   |   apelido, RG/CPF, endereço,       |                                   |
   |   referência, telefone)             |                                   |
   |-- clica "Enviar pelo WhatsApp" ---->|                                   |
   |                                    |-- mensagem pronta com nome + ------>|
   |                                    |   código do animal                  |
   |                                    |                          analisa o perfil
   |                                    |<-- conversa / entrevista ----------|
   |                                    |                          aprova ou não
   |                                    |   (aprovado: Termo de Adoção
   |                                    |    Responsável)
```

> **Importante:** preencher e enviar o formulário **não significa adoção
> aprovada automaticamente**. A equipe avalia cada caso e só dá
> continuidade se a adoção for aprovada.

Os dados enviados na mensagem são: nome do animal, código do animal e os
dados preenchidos no formulário. Nenhum dado fica salvo no site — tudo
segue direto para o WhatsApp da instituição.

---

## 5. Fluxo de doação (detalhado)

```
Visitante                              Site
   |
   |-- abre /doacao -------------------> mostra formas de ajudar + passo a passo
   |-- opção QR Code ------------------> escaneia com o app do banco e confirma
   |-- opção "Copiar chave" -----------> chave copiada; cola no app do banco
   |-- opção "Doar pelo WhatsApp" -----> abre conversa para combinar a doação
   |-- lê "Como utilizamos" -----------> transparência sobre o uso dos recursos
```

A chave Pix exibida (texto + QR Code) é sempre a cadastrada no painel, no
item **Contato** (ver item 7). Trocou a chave no painel, o site atualiza
automaticamente.

---

## 6. Gerenciando o conteúdo — o painel (CMS)

### 6.1. Acessando

- Abra no navegador o endereço do painel informado pela equipe técnica
  (ambiente local: `http://localhost:3333`; ou o endereço publicado do
  Studio).
- A interface do painel está **em português**.
- O menu lateral chama-se **“Conteúdo”** e mostra exatamente os itens da
  tabela do item 7.

### 6.2. Conceitos básicos

- **Editar e publicar**: ao alterar qualquer item, ele vira rascunho.
  Clique em **Publicar** para a alteração aparecer no site. Sem publicar,
  o site continua mostrando o conteúdo anterior.
- **Campos obrigatórios**: o painel avisa quando falta algo (borda/título
  em destaque). Não é possível publicar com erro de validação.
- **Ordem**: listas (animais, objetivos, trabalhos etc.) têm o campo
  **Ordem** — números menores aparecem primeiro no site.
- **Fotos**: clique na imagem para enviar/trocar; use o ajuste de
  enquadramento (hotspot) para escolher o foco da foto. Preencha o
  **texto alternativo**, que descreve a imagem.
- **Nada se perde fácil**: o painel mantém histórico de versões; dá para
  descartar alterações não publicadas.

### 6.3. Passo a passo geral (vale para qualquer conteúdo)

1. No menu **Conteúdo**, clique no item desejado (ex.: **Animais**).
2. Para criar novo, clique em **Criar**; para editar, clique no item da
   lista.
3. Preencha os campos (os obrigatórios estão marcados).
4. Clique em **Publicar** (ou **Salvar rascunho**, para continuar depois).
5. Abra o site e confira a página correspondente.

---

## 7. O que pode ser gerenciado em cada página

### 7.1. Página inicial — item “Página inicial”

| Grupo no painel | O que muda no site |
|---|---|
| **Hero — carrossel de imagens** | Fotos do topo em tela cheia (troca automática). Cada foto pode ter título, descrição e um botão com link (ex.: `/animais`, `/doacao`) |
| **Quem somos** | Selo, título, descrição, cartões informativos e a foto ao lado do texto |
| **Cabeçalhos das seções** | Selo/título/descrição de Objetivos, Trabalhos, Transparência, Prestação de contas e Contato |
| **Doação (dentro de “Página inicial”)** | Rótulo da chave Pix exibido no rodapé |
| **Rodapé** | Texto-resumo institucional e linha de direitos autorais |

> Observação: alguns campos de texto antigos do topo (“Hero — título…”)
> aparecem no painel mas **não têm efeito no site atual**, que exibe
> apenas o carrossel de imagens. Edite as imagens em
> **“Hero — carrossel de imagens”**.

### 7.2. Adoção — itens “Adoção (página)” + “Animais”

**“Adoção (página)”** — textos da jornada:

| Campo(s) | Onde aparece |
|---|---|
| Lista (selo/título/descrição) | Topo da página `/animais` |
| “Por que adotar?” (título/descrição) | Bloco de conscientização em `/animais` |
| Processo (selo/título/descrição + passos) | Etapas numeradas em `/animal/:id/adotar` |
| Formulário (título/descrição) | Cabeçalho do formulário de adoção |

**“Animais”** — um item por animal:

| Campo | Regras / onde aparece |
|---|---|
| Nome | Obrigatório; aparece em cartões, títulos e na mensagem do WhatsApp |
| Código único (6 dígitos) | **Automático e somente leitura**; usado na busca e na mensagem do WhatsApp. Não pode se repetir entre animais |
| Identificador (URL) | Gerado do nome; define o endereço da página do animal |
| Tipo | Cachorro ou gato (filtro da lista) |
| Idade (número + unidade anos/meses) | Exibida no cartão/detalhe; unidade alimenta o filtro de idade |
| Raça | Exibida no cartão/detalhe |
| Data de registro | Controle interno da equipe |
| Sexo | Macho ou fêmea (filtro da lista) |
| Personalidade, Condição física, Saúde | Textos exibidos no detalhe |
| Castrado / Vermifugado | Marcadores sim/não no detalhe |
| Descrição curta | Resumo no cartão e no detalhe |
| Foto | Foto principal (com texto alternativo) |
| Disponível para adoção | **Desmarcar oculta o animal do site** (sem apagar o cadastro) |
| Ordem | Posição na lista |

> Para “aposentar” um animal adotado sem apagar seu histórico: abra o
> cadastro e **desmarque “Disponível para adoção”**, depois publique.

### 7.3. Doação — item “Doação (página)” (+ listas de apoio)

| Campo(s) | Onde aparece |
|---|---|
| Ajuda (selo/título/descrição) | Topo da página `/doacao` |
| Formas (título/descrição + dinheiro/recursos) | Cartões “formas de ajudar” |
| Pix (título/descrição) | Quadro do QR Code |

Listas de apoio (itens próprios no menu **Conteúdo**):

| Item | Onde aparece |
|---|---|
| **Passos de doação** | Etapas numeradas de “Como doar” em `/doacao` |
| **Uso das doações** | Bloco “Como utilizamos” (transparência) |
| **Objetivos** | Lista da página inicial |
| **Trabalhos** | Cartões da página inicial |

### 7.4. Site e contato — itens “Site” e “Contato”

**“Site”**: nome, frase curta (tagline) e descrição institucional (usados
no cabeçalho/abas do navegador e mecanismos de busca).

**“Contato”** — o item mais sensível (alimenta WhatsApp, Pix e redes):

| Campo | Onde é usado |
|---|---|
| WhatsApp (número + rótulo) | Botões de WhatsApp do site inteiro e destino das mensagens de adoção/doação. Somente dígitos, com código do país (ex.: `5511999998888`) |
| Telefone, E-mail | Seção Contato |
| Instagram (URL + rótulo) | Link do Instagram na seção Contato |
| Chave Pix | Texto + QR Code na página de doação e rótulo no rodapé |

> Confira duas vezes qualquer troca de WhatsApp ou Pix — todos os botões
> do site passam a usar o novo valor imediatamente após publicar.

---

## 8. Observações importantes

1. **Código do animal é automático**: não digite manualmente; se o painel
   acusar código repetido ao salvar, confira se já existe outro animal com
   o mesmo código.
2. **Animal indisponível some do site**: `Disponível para adoção`
   desmarcado oculta o animal de listas, buscas e detalhes.
3. **Sempre publique**: edição sem publicar não aparece no site.
4. **Fallback de segurança**: se o painel estiver fora do ar ou vazio, o
   site exibe um conteúdo reserva básico — mas o correto é manter o painel
   atualizado e publicado.
5. **Menu do site é fixo**: os itens da barra de navegação (Início, Adoção,
   Doação etc.) não são editados no painel; só os conteúdos das páginas.
6. **Fotos**: prefira imagens nítidas e bem iluminadas; o site ajusta o
   tamanho automaticamente.
7. **Não publique dados de teste**: códigos, textos e chaves de exemplo
   devem ser substituídos pelos reais antes de divulgar o site.
