# Análise e proposta inicial — Patinhas Unidas PP

## Base da análise

**O que foi visto no material**

- O código-fonte do site institucional (React + Vite + TypeScript + Tailwind), com as rotas, páginas, seções, componentes e o conteúdo estático em `src/data/content.ts`.
- Os documentos `docs/sistema_adocao_animais.md`, `docs/Site Institucional - Patinhas Unidas.md`, `docs/Requisitos e modificações do sistema - Patinhas Unidas.md`, `docs/manual-do-usuario.md`, `docs/Patinhas Unidas - Descoberta e Entendimento do Negócio.md`, `docs/doação-adoção-denuncias-pedidos-ajuda.md`, `docs/denuncias.md` e `docs/referencias.md`.
- A execução de `npm run build` e `npm run lint`: ambas concluíram sem erro.
- As rotas existentes: `/`, `/animais`, `/animal/:id`, `/animal/:id/adotar`, `/doacao`, `/voluntariado` e `/denuncias`; qualquer endereço desconhecido redireciona para `/`.

**O que não foi possível validar**

- **Não há, no material analisado, um link público do site em produção.** Portanto, não validei o site publicado, o comportamento real em celular, o tempo de carregamento, a indexação nos buscadores nem eventuais diferenças entre o código e a versão no ar.
- A avaliação de design foi feita a partir das classes, cores e componentes do código, e não de capturas de tela.
- Os dados de contato, Pix, CNPJ e animais são fictícios ou estão marcados como “a confirmar” no próprio código; não confirmei os dados reais com a Patinhas Unidas.

**Convenção usada neste documento**

- “Visto” significa que a informação está no código ou nos documentos analisados.
- “(suposição)” marca uma inferência minha, que precisa ser confirmada com o cliente ou com o site publicado.

---

# TAREFA 1 — ANÁLISE

## 1. Estrutura: páginas e seções

Todas as páginas usam o mesmo cabeçalho fixo (logo, menu, botão “Doe Agora” e menu lateral no celular) e o mesmo rodapé (resumo institucional, seções, contato, chave Pix e direitos autorais). Abaixo estão apenas as seções específicas de cada página.

| Rota | Página | Seções que aparecem | Situação |
|---|---|---|---|
| `/` | Início | Hero com carrossel de imagens; Quem Somos (título, texto, imagem e 3 cartões); Objetivos (3 cartões e botão “Seja voluntário”); Trabalhos (6 cartões); Adoção em destaque (3 cartões de animais e botão “Ver todos”); Transparência / Como utilizamos as doações (título, texto, imagem, 3 itens e botão “Ver mais”); Contato (Instagram, WhatsApp e e-mail); rodapé | Visto no código |
| `/animais` | Adoção — lista de animais | Hero de página (selo, título, descrição, 2 botões, 3 tópicos, imagem e cartão flutuante); bloco “Por que adotar?”; formulário de filtros (espécie, sexo, unidade de idade e busca por nome/código); contador de resultados; grade de cartões; fundo de página | Visto no código |
| `/animal/:id` | Animal — detalhes | Botão “Voltar”; foto ou inicial do nome; nome; tipo, idade e sexo; código e raça; descrição curta; ficha com código, espécie, sexo, idade, raça, personalidade, condição física e saúde; marcadores de castração e vermifugação; botões “Quero adotar este animal” e “Compartilhar”; link para o Instagram; nota sobre adoção | Visto no código |
| `/animal/:id/adotar` | Solicitação de adoção | Botão “Voltar”; seção “Processo de adoção” com 4 etapas; formulário com nome completo, apelido, RG/CPF, endereço, referência e telefone; aviso de que o preenchimento não é aprovação automática; botão “Enviar pelo WhatsApp” | Visto no código |
| `/doacao` | Doação | Hero de página; “Como sua doação ajuda” (4 cartões, destaque e botão); “Doação em dinheiro” com bloco Pix (chave, titular, CNPJ, botão copiar, enviar comprovante, compartilhar e aviso), espaço de QR Code e 3 passos; “Doação de recursos” com 7 itens e botão de WhatsApp; bloco “Como utilizamos as doações” | Visto no código |
| `/voluntariado` | Voluntariado | Hero de página; seção de formulário com “Como você pode ajudar” (4 itens), “O que a ONG fornece” (4 itens), formulário (nome, WhatsApp, bairro/comunidade, dias, horários e consentimento) e contato alternativo por WhatsApp/Instagram | Visto no código |
| `/denuncias` | Denúncias | Hero próprio (baixar checklist e pedir ajuda no WhatsApp, 3 tópicos e imagem); faixa de emergência com telefone 190; “Por que denunciar?” (3 cartões, destaque e complemento); “Canais de denúncia” (6 cartões e aviso); “Como fazer a denúncia” (4 passos); “Informações que ajudam na denúncia” (7 blocos e cartão do checklist em PDF); seção final de apoio com WhatsApp e Instagram | Visto no código |
| `*` | Endereço não encontrado | Redireciona para `/` | Visto no código |

**Observações de estrutura**

- A página inicial **não tem uma seção completa de Doação**; ela tem o botão “Doe Agora” no cabeçalho, a seção de transparência e a chave Pix no rodapé. A doação detalhada está em `/doacao`.
- A página inicial **tem uma prévia de adoção** com 3 animais, mas a lista completa e os filtros estão em `/animais`.
- Não existe página de “Pedidos de ajuda”, embora esse processo apareça na documentação de descoberta do negócio.
- Não existe página de login, cadastro de usuário, área do contribuinte ou painel administrativo.
- O menu do cabeçalho tem os itens “Início”, “Sobre” (com Quem Somos, Objetivos, Trabalhos e Transparência), “Adoção”, “Doação” (com Como doar e Transparência), “Voluntariado”, “Denúncias” e “Contato”.

## 2. Funcionalidades que existem hoje

| Funcionalidade | Como funciona hoje | Limitação principal |
|---|---|---|
| Navegação e menu | Cabeçalho fixo; menus suspensos no computador; menu lateral no celular; botões de fechar, ESC e bloqueio de rolagem | Os links do rodapé têm um possível problema de montagem (ver item 5) |
| Carrossel do topo | 3 imagens, troca automática a cada 6 segundos, setas laterais e bolinhas; respeita a preferência de movimento reduzido | Não tem texto, chamada ou botão sobre a imagem; não tem botão de pausa |
| Lista de animais | Grade com cartões de nome, código, idade, sexo, raça e botão “Quero adotar” | Os 4 animais são fictícios e não têm foto; o cartão mostra a inicial do nome |
| Filtros e busca | Filtros por espécie, sexo e unidade de idade (anos/meses); busca por nome ou código; botão “Limpar filtros”; contador e mensagem de “nenhum animal encontrado” | O filtro de idade é só por unidade, não por faixa; a busca não considera raça ou outros campos |
| Detalhes do animal | Ficha completa, marcadores de castração/vermifugação, botão de adoção e compartilhamento | Sem foto real; o botão de compartilhar depende do recurso do navegador ou copia o link |
| Formulário de adoção | Coleta nome, apelido, RG/CPF, endereço, referência e telefone; ao enviar, abre o WhatsApp com uma mensagem pronta contendo o nome e o código do animal | Não salva o pedido, não gera protocolo, não permite acompanhamento e não tem aviso de privacidade nem consentimento específico |
| Doação via Pix | Mostra chave, titular e CNPJ; botão “Copiar chave”; botão para enviar comprovante no WhatsApp; botão para compartilhar a doação; texto informando que o site não processa pagamentos | QR Code aparece como “em breve”; chave, titular e CNPJ são fictícios ou estão “a confirmar” |
| Doação de recursos | Lista 7 itens (alimentação, medicamentos, castração, vermifugação, saúde, coleiras e higiene) e botão para combinar entrega no WhatsApp | A lista é a mesma de “Como utilizamos as doações”; não é uma lista específica de recursos aceitos |
| Formulário de voluntariado | Coleta nome, WhatsApp, bairro, dias e horários; checkbox de consentimento; ao enviar, abre o WhatsApp com a mensagem pronta | Não salva a inscrição nem acompanha o contato; o consentimento não explica finalidade, prazo e direitos |
| Guia de denúncias | Explica por que denunciar, lista canais (190, 181, DEPAI, 197, Ministério Público e Prefeitura/órgãos ambientais), passo a passo e informações úteis | Os canais são genéricos e podem variar por cidade/estado; não há registro ou acompanhamento da denúncia |
| Checklist de denúncia | Download de um PDF de 2 páginas, formato A4, em `public/checklist-denuncia-patinhas-unidas.pdf` | É um material de apoio; não é um formulário preenchido dentro do site |
| Contato | Cartões de Instagram, WhatsApp/telefone e e-mail; links diretos | WhatsApp, telefone e e-mail são fictícios ou de exemplo |
| Rodapé | Resumo, links de seções, contatos, chave Pix e direitos autorais | O link “Como doar” aponta para `/#doacao`, que não existe na página inicial |

**Funcionalidades que não existem no site atual**

- Login, criação de conta, recuperação de senha e perfil de usuário.
- Cadastro de animais por contribuintes.
- Aprovação ou moderação de animais pela administração.
- Registro de pedidos de adoção em uma fila.
- Código de protocolo e consulta de andamento.
- Status do pedido (pendente, em análise, deferido ou indeferido).
- Justificativa de indeferimento.
- Painel administrativo.
- Página ou formulário de pedidos de ajuda.
- Pagamento online ou doação automática.
- Painel de conteúdo (CMS) para editar textos e fotos sem programador.
- Notificações automáticas por e-mail ou WhatsApp.
- Área de transparência com relatórios financeiros.
- Política de privacidade, aviso de cookies e termos de uso.
- Busca global, favoritos, comparação de animais e página 404 personalizada.

## 3. Conteúdo: o que existe e o que falta

| Tipo de conteúdo | O que existe hoje | Situação |
|---|---|---|
| Textos institucionais | Nome, frase curta, descrição, “Quem Somos”, objetivos, trabalhos e transparência | Visto no código; textos em parte fictícios |
| Objetivos | 3 itens: proteção dos animais, atendimento a quem precisa e adoção responsável | Visto no código |
| Trabalhos | 6 frentes: resgate, pedidos de ajuda, denúncias, cuidados diários, encaminhamento para adoção e busca por recursos | Visto no código; sem fotos |
| Animais | 4 animais fictícios (Mel, Thor, Mia e Simba), com código, tipo, idade, raça, sexo, personalidade, condição física, saúde, castração, vermifugação e descrição | Visto no código; descrições contêm “(dado fictício)” |
| Adoção | Explicação em 4 etapas, aviso de análise, nota de que a adoção é para maiores de 18 anos e formulário | Visto no código |
| Doação | Formas de ajudar, Pix, passo a passo, doação de recursos e transparência | Visto no código; chave e QR Code pendentes |
| Transparência | Lista de como as doações são usadas | Visto no código; não há relatórios, comprovantes ou prestação de contas |
| Voluntariado | Como ajudar, o que a ONG fornece, formulário e consentimento | Visto no código |
| Denúncias | Guia completo, canais, checklist em PDF e apoio pelo WhatsApp | Visto no código |
| Contato | Instagram, WhatsApp/telefone e e-mail | Visto no código; dados fictícios ou de exemplo |
| Imagens | Logo, uma foto de filhote, um padrão de patinhas, uma imagem gerada e um fundo de página | Visto no código; não há fotos reais dos animais, da equipe ou do espaço |
| Dados de contato | WhatsApp, telefone, e-mail, chave Pix, titular e CNPJ | Placeholders ou “a confirmar” no código |
| Documentos | Checklist de denúncia em PDF | Visto no repositório |
| Política de privacidade | Não existe | Visto no código |
| Termo de adoção | Não está disponível no site | Visto no código e nos documentos |
| Critérios de adoção | Apenas “maiores de 18 anos, mediante análise” | Visto no código; critérios detalhados não estão publicados |
| Perguntas frequentes | Não existe | Visto no código |
| Relatórios de transparência | Não existem | Visto no código |
| Histórico, equipe e apresentação dos protetores | Não existem | Visto no código |
| Depoimentos, parceiros e casos de sucesso | Não existem | Visto no código |

**Observação importante sobre o conteúdo:** o próprio código informa que os dados são fictícios para validação do layout. Há textos como “dado fictício”, “Dados e fotos fictícios para validação do layout”, “Chave Pix (fictícia)” e “Site institucional (Etapa 1, conteúdo fictício)”. Isso significa que o site atual **não está pronto para publicação** sem a substituição dos conteúdos e dos contatos reais.

## 4. Design: estilo visual, cores, celular, pontos fortes e fracos

### 4.1. Estilo e identidade

O site tem um visual acolhedor e afetivo, coerente com a causa animal: fundo creme, cartões brancos, cantos arredondados, sombras suaves, botões em formato de pílula e ícones de patinha. A linguagem é simples e próxima do visitante, com títulos fortes e chamadas diretas (“Doe Agora”, “Quero adotar”, “Envie pelo WhatsApp”).

### 4.2. Cores

| Token | Cor | Uso principal |
|---|---|---|
| `creme` | `#fff8ef` | Fundo geral e blocos de apoio |
| `branco` | `#ffffff` | Cartões e seções de conteúdo |
| `laranja` | `#e8832a` | Destaques, ícones e detalhes |
| `laranja-claro` | `#fdeeda` | Faixas, selos e fundos suaves |
| `terracota` | `#b91c1c` | Botões principais e destaques de título |
| `terracota-dark` | `#8b1414` | Estado de foco/hover dos botões |
| `marrom` | `#5b3a29` | Textos secundários, bordas e botões alternativos |
| `marrom-dark` | `#3d271c` | Rodapé |
| `preto` | `#1c1410` | Textos principais |

A paleta é quente e consistente. O vermelho/terracota chama atenção para as ações principais, enquanto o creme e o marrom suavizam a leitura.

### 4.3. Tipografia e composição

- Fonte do sistema (Segoe UI, system-ui, Roboto etc.), sem fonte própria carregada.
- Títulos em negrito forte (`extrabold`), com tamanhos que chegam a 3xl/4xl e cerca de 2,6 rem no hero das páginas internas.
- Textos de apoio em 14–18 px, com bastante uso de opacidade (`text-preto/70`, `text-preto/60`, `text-preto/50`).
- Selos em maiúsculas com espaçamento, cartões com bordas finas e sombras discretas.
- Layout centralizado em `max-w-6xl`, com grades de 2, 3 ou 4 colunas e imagens em proporção 4:3 ou 16:10.

### 4.4. Uso no celular

O código foi escrito para celular, tablet e computador:

- O menu do computador vira um menu lateral no celular, com fundo escurecido, botão de fechar e submenus expansíveis.
- As grades se reorganizam em uma ou duas colunas.
- Os botões ficam largos e empilhados.
- O cabeçalho permanece fixo e o rodapé se reorganiza em blocos.
- O carrossel e os cartões usam largura total e proporções que evitam estouro horizontal.

**Ressalva:** não foi possível testar o site em um aparelho real ou em navegador com captura de tela. A avaliação acima é feita pelo código. (suposição) Em telas pequenas, o hero de 60% da altura da tela e a página de denúncias, que é longa, podem deixar a primeira dobra pesada; isso precisa ser conferido visualmente.

### 4.5. Pontos fortes

- Identidade visual consistente e adequada ao tema.
- Boa hierarquia: títulos, textos de apoio e botões são fáceis de distinguir.
- Botões de ação claros e repetidos em pontos estratégicos.
- Componentes reaproveitados (hero de página, cartões, selos e seções), o que facilita a manutenção.
- Preocupação com acessibilidade: `aria-label`, `aria-labelledby`, textos alternativos, foco visível, `prefers-reduced-motion` e mensagens de estado.
- Estrutura responsiva planejada desde o início.
- Boa separação entre páginas institucionais, adoção, doação, voluntariado e denúncias.

### 4.6. Pontos fracos

- Uso repetido da mesma imagem de filhote em várias páginas; não há fotos reais dos animais, da equipe ou do espaço.
- Os cartões de animais sem foto mostram apenas a inicial do nome, o que passa uma sensação de protótipo.
- O carrossel do topo é só de imagens: não há título, mensagem ou botão sobre ele. A mensagem principal fica apenas no texto alternativo da imagem.
- Textos pequenos com opacidade baixa (`text-preto/50`, `text-creme/60`, `text-white/60`) podem ter contraste insuficiente para leitura confortável.
- O carrossel troca sozinho e não tem botão de pausa; isso pode incomodar quem tem sensibilidade a movimento, mesmo com a preferência de movimento reduzido respeitada.
- Ícones feitos com caracteres (`♥`, `●`, `✚`) convivem com ícones desenhados; o resultado é menos uniforme.
- Formulários não têm mensagem de sucesso nem tratamento de erro visível; ao enviar, o site apenas abre o WhatsApp.
- O QR Code do Pix aparece como “em breve”.
- Imagens pesadas: o fundo tem cerca de 685 KB, a imagem gerada cerca de 757 KB e o logo cerca de 361 KB.
- Não há metadados específicos por página (título, descrição e imagem de compartilhamento), o que prejudica o compartilhamento e a busca.
- O rodapé tem links montados de forma aparentemente incorreta e um link para uma seção de doação que não existe na página inicial.
- A página de doação repete o bloco “Como utilizamos as doações” e usa a mesma lista na seção “Doação de recursos”, o que pode confundir.

## 5. Problemas e oportunidades

| # | Problema ou oportunidade | Evidência | Efeito para o projeto | Encaminhamento sugerido |
|---|---|---|---|---|
| 1 | Contatos e Pix fictícios | `src/data/content.ts` | O site não pode ser divulgado como está | Substituir WhatsApp, telefone, e-mail, Pix, titular e CNPJ pelos dados reais |
| 2 | Animais fictícios e sem foto | `src/data/content.ts` | Pouca confiança e baixa conversão | Cadastrar animais reais e enviar fotos |
| 3 | Adoção só por WhatsApp | `AdocaoForm.tsx` e `useSiteContent.ts` | Não há registro, protocolo nem acompanhamento | Criar o pedido dentro do sistema e usar o WhatsApp como complemento |
| 4 | Falta de conta e área do contribuinte | Código atual | A população não consegue cadastrar animais sozinha | Criar cadastro, login e área “Meus animais” |
| 5 | Falta de painel administrativo | Código atual | A equipe não consegue organizar a fila de pedidos | Criar painel com fila, filtros, status e justificativas |
| 6 | Falta de protocolo e status | Código e documento do sistema | O adotante não sabe o andamento do pedido | Gerar protocolo e permitir consulta por CPF + código |
| 7 | Falta de página de pedidos de ajuda | Menu e páginas atuais | Um dos processos principais do negócio não tem entrada no site | Criar página e formulário específicos |
| 8 | Denúncias só como guia | `DenunciasPage.tsx` | A ONG não registra nem acompanha a denúncia pelo site | Em uma segunda fase, criar registro e acompanhamento |
| 9 | Falta de aviso de privacidade e LGPD | Código atual | Risco no tratamento de RG/CPF, endereço e telefone | Criar aviso, consentimento, finalidade, retenção e direitos |
| 10 | Critérios e termo de adoção ausentes | Código e documentos | O adotante não sabe o que será avaliado | Cliente fornece critérios e termo; site publica |
| 11 | Falta de prestação de contas | Código atual | Menor confiança do doador | Publicar relatórios e destinação dos recursos |
| 12 | Links do rodapé com possível erro | `Footer.tsx` | Navegação pode falhar | Corrigir a montagem dos links e o destino de “Como doar” |
| 13 | Bloco de doação de recursos confuso | `DoacaoPage.tsx` | O doador não entende o que pode doar | Separar “o que doar” de “como usamos as doações” |
| 14 | QR Code pendente | `DoacaoPage.tsx` | Dificulta a doação pelo celular | Gerar ou enviar o QR Code real |
| 15 | Conteúdo estático, sem painel | `src/data/content.ts` | Toda alteração depende de programador | Criar painel simples ou CMS em fase posterior |
| 16 | Documentação desatualizada | `manual-do-usuario.md` e `Site Institucional...md` falam em CMS/Sanity; o código atual não tem CMS | Risco de expectativa errada | Atualizar os documentos e alinhar o escopo |
| 17 | Sem metadados por página | `index.html` | Compartilhamento e busca fracos | Criar títulos, descrições e imagens de compartilhamento por página |
| 18 | Sem analytics nem aviso de cookies | Código atual | Não há medição de uso nem transparência | Definir ferramenta e aviso, se forem usados |
| 19 | Sem página 404 | `App.tsx` | Endereço errado volta para a home sem explicação | Criar página de erro amigável |
| 20 | Acessibilidade a revisar | Cores e componentes | Dificulta leitura para parte do público | Revisar contraste, pausa do carrossel e textos pequenos |
| 21 | Imagens pesadas | `src/assets` | Carregamento mais lento, sobretudo no celular | Comprimir, redimensionar e usar formatos adequados |
| 22 | Formulário de adoção sem consentimento | `AdocaoForm.tsx` | Coleta dados sensíveis sem aviso específico | Incluir aviso e consentimento, como no voluntariado |
| 23 | Falta de confirmação após envio | Formulários | O usuário não sabe se deu certo | Mostrar confirmação e próximos passos |
| 24 | Código de animal não é automático | `content.ts` | No futuro, pode haver códigos repetidos | Gerar código único de 6 dígitos no sistema |
| 25 | Múltiplos interessados e remoção do animal adotado não estão implementados | Documento do sistema | Regras já definidas não são aplicadas | Implementar na fila de adoções |

**Oportunidades principais**

- Transformar o site de vitrine em um canal organizado de adoção, sem perder a simplicidade.
- Dar autonomia para contribuintes cadastrarem animais, reduzindo o trabalho manual da equipe.
- Dar transparência ao adotante com protocolo e status.
- Centralizar a fila de pedidos e o histórico dos animais no painel.
- Usar o WhatsApp para conversa e relacionamento, não como único lugar de registro.
- Reforçar a confiança com fotos reais, histórico, critérios claros, termo e prestação de contas.
- Aproveitar a base visual já construída, evitando refazer o que está pronto.
- Em uma segunda fase, incluir pedidos de ajuda, acompanhamento de denúncias, notificações e relatórios.

## 6. Como o processo de adoção funciona hoje

### 6.1. Na operação atual (documentação)

A documentação de descoberta do negócio descreve o fluxo atual assim:

**Interessado → contato pelo Instagram → análise do interessado → aprovação → assinatura do Termo de Adoção Responsável.**

Os dados coletados incluem maioridade, condições econômicas, estilo de vida, forma de cuidado, endereço, nome, apelido, RG/CPF, referência e telefone. A análise é feita pela equipe, e a aprovação depende da conversa e da avaliação do perfil.

### 6.2. No site atual (código)

O site atual faz apenas a parte inicial:

1. O visitante entra em `/animais`, filtra e escolhe um animal.
2. Abre a página do animal e clica em “Quero adotar este animal”.
3. Lê as 4 etapas do processo e preenche o formulário.
4. Ao enviar, o site abre o WhatsApp com uma mensagem pronta contendo o nome e o código do animal e os dados preenchidos.
5. A equipe continua a conversa e a análise pelo WhatsApp.
6. Se aprovado, o adotante assina o Termo de Adoção Responsável fora do site.

**O que não acontece:** o pedido não é salvo, não gera protocolo, não entra em uma fila, não tem status e não pode ser consultado depois. O site não tem login, cadastro de animais, painel administrativo nem histórico. Em resumo: **o site atual é uma vitrine com um formulário que abre o WhatsApp; ele não é o sistema de adoção.**

### 6.3. O que o sistema documentado propõe

O arquivo `sistema_adocao_animais.md` descreve uma plataforma com três perfis:

- **Contribuinte:** cria conta, cadastra animais, informa saúde, características, local e contato, e acompanha os pedidos relacionados aos seus animais.
- **Interessado em adoção:** visualiza os animais, consulta informações, solicita adoção sem criar conta, preenche o formulário, acompanha o protocolo e consulta o resultado.
- **Administrador:** gerencia animais, aprova cadastros, analisa a fila de adoções, altera status, registra justificativas e entra em contato pelo WhatsApp.

O fluxo documentado é:

1. O contribuinte cria uma conta e cadastra o animal.
2. O sistema registra as informações e o animal é disponibilizado no espaço público, conforme as regras de publicação.
3. O interessado vê os animais, escolhe um e preenche o formulário de adoção.
4. O sistema registra a solicitação e gera um código de protocolo único.
5. O administrador analisa e atualiza o status.
6. O interessado acompanha o andamento com CPF + código de protocolo.
7. O resultado pode ser **deferido** (aprovado) ou **indeferido** (recusado, com justificativa obrigatória).

Os quatro status previstos são:

| Status | Descrição |
|---|---|
| Pendente | Solicitação recebida e aguardando análise. |
| Em análise | Solicitação sendo avaliada pelo administrador. |
| Deferido | Solicitação aprovada. |
| Indeferido | Solicitação recusada, com justificativa obrigatória. |

### 6.4. Decisões já registradas no documento

- Os administradores analisam o cadastro de animais e podem aceitar ou não.
- Vários interessados podem solicitar o mesmo animal ao mesmo tempo.
- Os critérios de adoção são definidos na entrevista pelo WhatsApp; o sistema organiza o processo, não decide os critérios.
- Cada responsável cuida do processo dos animais que cadastrou; os administradores monitoram os animais de terceiros sem interferir.
- O contato com o interessado é feito pelo responsável pelo animal.
- Quando a adoção é aprovada, o animal deve ser retirado do espaço público.
- Cada cadastro feito por usuário é avaliado antes de ser aceito.
- Animais não adotados permanecem no sistema até serem adotados ou removidos pelo responsável.

### 6.5. Pontos que ainda precisam ser definidos com o cliente

- Como tratar ninhadas ou grupos de animais no mesmo cadastro.
- Quais informações pessoais podem ser exibidas e por quanto tempo ficam guardadas.
- Como o adotante será avisado das mudanças de status.
- Se o sistema terá notificações por e-mail, WhatsApp ou apenas consulta manual.
- Quais dados serão obrigatórios no cadastro do animal e no formulário de adoção.
- Como será feita a exclusão ou atualização de dados pessoais (LGPD).
- Se o painel terá mais de um nível de administrador.

---

# TAREFA 2 — DESCRIÇÃO INICIAL DA PROPOSTA

> Rascunho de escopo, em linguagem simples. A proposta descreve o site a ser desenvolvido e o fluxo de adoção que ele vai organizar. Não são tratados aqui preço nem prazo.

## a) Entendimento do problema

A Patinhas Unidas é um grupo voluntário de proteção animal, sem CNPJ, que resgata, cuida e encaminha cães e gatos para adoção, além de receber pedidos de ajuda, denúncias e doações. O trabalho depende de voluntários e da colaboração da comunidade, mas as informações sobre o grupo e sobre as formas de ajudar estão espalhadas entre Instagram, WhatsApp, documentos e conversas. Quem quer adotar, doar, ser voluntário ou denunciar precisa procurar em canais diferentes, juntar informações e entender sozinho o que fazer, e nem sempre encontra tudo o que precisa de forma clara e atualizada.

Pedidos de adoção, dados pessoais e conversas ficam misturados, sem histórico, sem protocolo e sem acompanhamento. O adotante não sabe em que etapa está o seu pedido, o contribuinte não tem um lugar organizado para cadastrar e gerenciar seus animais e o administrador não tem uma visão única das solicitações. Isso aumenta o trabalho manual dos voluntários e dificulta a continuidade do cuidado com os animais.

O objetivo é reunir as informações do grupo e dos processos de colaboração em um só lugar, com linguagem simples e navegação clara, para que o grupo organize seu trabalho e para que qualquer pessoa interessada em colaborar saiba rapidamente o que o grupo faz, como ajudar e o que acontece depois.

### Resultado esperado

Com o site, espera-se que as informações do grupo deixem de ficar espalhadas e passem a ter um ponto único de consulta. Quem quer colaborar deve encontrar rapidamente o que o grupo faz, quais animais estão disponíveis e como doar, ser voluntário ou denunciar. Os pedidos de adoção passam a ter registro, protocolo e status, permitindo que o adotante acompanhe cada etapa. O contribuinte ganha autonomia para cadastrar e atualizar seus animais, e o administrador passa a enxergar a fila de solicitações de forma organizada. Com isso, o trabalho manual dos voluntários diminui, o atendimento fica mais transparente e a adoção responsável ganha continuidade.

## b) Solução proposta

A proposta é desenvolver um site que funcione como a central de informações da Patinhas Unidas: um lugar único, organizado e fácil de entender, onde o grupo apresenta o que faz e onde quem quer colaborar encontra o caminho para ajudar. Em vez de espalhar informações entre Instagram, WhatsApp, PDFs e conversas, o site reúne tudo em páginas claras — apresentação, animais disponíveis, doação, voluntariado, denúncias e, em uma etapa seguinte, pedidos de ajuda.

O **visitante** conhece a instituição, vê os animais, filtra por espécie, sexo e idade, abre a ficha completa, compartilha e consulta as formas de doação, voluntariado e denúncia sem precisar de cadastro. O **adotante** envia um pedido de adoção sem criar conta, recebe um código de protocolo e acompanha o andamento pelo CPF e pelo protocolo, vendo o status, a data e a justificativa em caso de recusa. O **contribuinte** cria uma conta, cadastra seus animais com fotos, informações de saúde, características, local e contato, mantém tudo atualizado e acompanha os pedidos recebidos. O **administrador** aprova ou recusa cadastros de animais, organiza a fila de adoções, muda o status, registra justificativas e entra em contato com os interessados pelo WhatsApp.

O WhatsApp continua sendo o canal de conversa e de aproximação; o site passa a ser a referência para consultar, registrar e acompanhar as informações. Assim, o grupo ganha organização e quem quer ajudar ganha clareza sobre como e onde colaborar, com tudo em um só lugar.

## c) Páginas do site

| Código | Página | Seções principais | Prioridade |
|---|---|---|---|
| P01 | Início | Hero com mensagem e chamadas; Quem Somos; Objetivos; Trabalhos; Adoção em destaque; Transparência; Contato; rodapé | Essencial |
| P02 | Adoção — lista de animais | Hero; “Por que adotar?”; filtros de espécie, sexo, idade e busca; contador; cartões dos animais; mensagem de lista vazia | Essencial |
| P03 | Animal — detalhes | Foto; nome; código; espécie; sexo; idade; raça; personalidade; condição física; saúde; castração; vermifugação; descrição; compartilhar; “Quero adotar” | Essencial |
| P04 | Solicitação de adoção | Explicação do processo; formulário; consentimento de privacidade; envio; confirmação com protocolo | Essencial |
| P05 | Consulta de protocolo | CPF; código de protocolo; dados do animal; data; status; histórico; justificativa | Essencial |
| P06 | Doação | Hero; como a doação ajuda; Pix com chave e QR Code; copiar chave; enviar comprovante; doação de recursos; transparência; passo a passo | Essencial |
| P07 | Voluntariado | Hero; como ajudar; o que a ONG fornece; formulário; consentimento; contato | Essencial |
| P08 | Denúncias | Hero; faixa de emergência 190; por que denunciar; canais; passo a passo; informações úteis; checklist em PDF; apoio pelo WhatsApp | Essencial |
| P09 | Pedidos de ajuda | Orientação; formulário com animal, situação, foto, endereço e contato; confirmação; retorno | Desejável |
| P10 | Entrar e criar conta | Login; cadastro com nome, e-mail e senha; recuperação de senha; consentimento | Essencial |
| P11 | Minha área (contribuinte) | Perfil; meus animais; pedidos recebidos; status; dados de contato | Essencial |
| P12 | Cadastrar e editar animal | Dados do animal; saúde; características; local; foto; disponibilidade para adoção | Essencial |
| P13 | Painel administrativo | Fila de adoções; filtros; status; justificativa; animais; aprovação de cadastros; usuários; contato pelo WhatsApp | Essencial |
| P14 | Privacidade e LGPD | Aviso de privacidade; finalidades; dados coletados; direitos; retenção; contato do responsável | Essencial |
| P15 | Transparência | Prestação de contas; relatórios; destinação das doações; comprovantes | Desejável |

**Observação:** as páginas P07 e P08 fazem parte do site institucional e entram como essenciais porque sustentam a divulgação e os canais de apoio, mas não são o foco novo do projeto. A página P15 pode começar como uma seção da home e virar página própria em uma segunda fase.

## d) Funcionalidades do sistema

| Código | Funcionalidade | Descrição do ponto de vista do usuário | Prioridade |
|---|---|---|---|
| RF01 | Páginas institucionais e navegação | O visitante encontra quem é a Patinhas Unidas, o que ela faz, seus objetivos, seus trabalhos, a transparência e os canais de contato. | Essencial |
| RF02 | Vitrine de animais | O visitante vê os animais disponíveis em cartões com nome, código, idade, sexo, raça e foto. | Essencial |
| RF03 | Filtros e busca | O visitante filtra por espécie, sexo e idade e busca pelo nome ou pelo código do animal. | Essencial |
| RF04 | Detalhes do animal | O visitante abre a ficha completa do animal, com saúde, personalidade, condições e informações de adoção. | Essencial |
| RF05 | Compartilhar animal | O visitante compartilha o link daquele animal com outras pessoas. | Essencial |
| RF06 | Pedido de adoção sem conta | O adotante preenche seus dados e envia o pedido de adoção sem precisar criar uma conta. | Essencial |
| RF07 | Protocolo do pedido | O adotante recebe um código único para acompanhar a solicitação. | Essencial |
| RF08 | Consulta de protocolo | O adotante informa CPF e protocolo e vê o status, a data, o animal e a justificativa, se houver. | Essencial |
| RF09 | Cadastro, login e recuperação de senha | O contribuinte cria uma conta com nome, e-mail e senha, entra na plataforma e recupera a senha se precisar. | Essencial |
| RF10 | Perfil do contribuinte | O contribuinte mantém seus dados de contato e endereço atualizados. | Essencial |
| RF11 | Cadastro de animal | O contribuinte cadastra um animal com nome, espécie, sexo, idade, raça, descrição e local. | Essencial |
| RF12 | Fotos e informações de saúde | O contribuinte adiciona fotos e informa castração, vermifugação, condições físicas e doenças. | Essencial |
| RF13 | Aprovação de cadastro de animal | O administrador analisa o animal cadastrado e decide se ele pode ser publicado. | Essencial |
| RF14 | Fila de adoções | O administrador vê todos os pedidos, filtra por status e identifica o animal e o interessado. | Essencial |
| RF15 | Mudança de status | O administrador marca o pedido como pendente, em análise, deferido ou indeferido. | Essencial |
| RF16 | Justificativa de indeferimento | O administrador registra o motivo da recusa, e o adotante consegue ler esse motivo. | Essencial |
| RF17 | Acompanhamento pelo contribuinte | O contribuinte vê os pedidos recebidos para os animais que cadastrou. | Essencial |
| RF18 | Contato pelo WhatsApp | O administrador ou o responsável pelo animal abre a conversa com o interessado pelo WhatsApp. | Essencial |
| RF19 | Retirar animal da lista | O responsável ou o administrador marca o animal como adotado ou indisponível, e ele sai da vitrine. | Essencial |
| RF20 | Vários interessados no mesmo animal | O sistema permite que mais de uma pessoa solicite o mesmo animal, sem travar a lista. | Essencial |
| RF21 | Código único do animal | O sistema gera automaticamente um código numérico de 6 dígitos para cada animal. | Essencial |
| RF22 | Doação via Pix | O visitante vê a chave e o QR Code, copia a chave, envia o comprovante e compartilha a doação. | Essencial |
| RF23 | Doação de recursos | O visitante vê quais materiais são aceitos e combina a entrega pelo WhatsApp. | Desejável |
| RF24 | Voluntariado | O visitante preenche o formulário e envia sua disponibilidade pelo WhatsApp. | Desejável |
| RF25 | Denúncias | O visitante consulta o guia, baixa o checklist e pede apoio pelo WhatsApp. | Desejável |
| RF26 | Pedidos de ajuda | O visitante envia um pedido de ajuda com animal, situação, foto, endereço e contato. | Desejável |
| RF27 | Aviso de privacidade e consentimento | O usuário entende quais dados são coletados, para quê, por quanto tempo e como pedir correção ou exclusão. | Essencial |
| RF28 | Notificações por e-mail | O adotante e o contribuinte recebem avisos quando o status do pedido muda. | Desejável |
| RF29 | Relatórios e exportação | O administrador consulta totais por status, animais cadastrados e adoções concluídas. | Desejável |
| RF30 | Painel de conteúdo | O administrador edita textos, fotos e contatos do site sem depender de programador. | Desejável |

**Observação:** RF23 a RF26 e RF28 a RF30 são candidatas à Fase 2. As funcionalidades essenciais da Fase 1 são as que sustentam o fluxo principal de adoção: RF01 a RF22 e RF27.

## e) Requisitos gerais

- **Celular e computador:** todas as páginas e o painel devem funcionar bem em celular, tablet e computador, com botões fáceis de tocar, textos legíveis e formulários que não exijam rolagem lateral.
- **Navegação e acessibilidade:** menu claro, foco visível, textos alternativos nas imagens, contraste adequado, possibilidade de pausar o carrossel e respeito à preferência de movimento reduzido.
- **Segurança:** cada pessoa acessa apenas o que lhe pertence; o contribuinte só vê e edita seus animais e seus pedidos; o administrador tem acesso às áreas de gestão; senhas não ficam visíveis; o site deve usar conexão segura (HTTPS) e proteger as áreas restritas contra acesso indevido.
- **Privacidade e LGPD:** aviso de privacidade em linguagem simples, consentimento nos formulários, explicação da finalidade dos dados, tempo de guarda, possibilidade de correção e exclusão e canal de contato do responsável pelo tratamento. Como o grupo não tem CNPJ, o aviso deve deixar claro quem é o responsável pelos dados.
- **Backup:** rotina de cópia de segurança das informações do sistema, com possibilidade de restauração em caso de perda ou erro.
- **Desempenho:** imagens otimizadas, páginas leves e carregamento rápido, principalmente no celular.
- **Busca e compartilhamento:** cada página deve ter título, descrição e imagem de compartilhamento adequados; os links dos animais devem funcionar bem quando compartilhados.
- **Compatibilidade:** funcionamento nas versões atuais dos principais navegadores (Chrome, Edge, Firefox e Safari).
- **Manutenção:** o sistema deve ser organizado para facilitar correções e evoluções futuras.

## f) Combinados sobre conteúdo e design

- **Textos:** o cliente (Patinhas Unidas) fornece os textos finais de todas as páginas, incluindo apresentação, história, objetivos, trabalhos, critérios de adoção, termo de adoção, perguntas frequentes, política de privacidade e informações de transparência.
- **Fotos:** o cliente fornece as fotos dos animais, da equipe, do espaço e das ações. As fotos devem ser nítidas, ter boa iluminação e o cliente deve garantir o direito de uso das imagens.
- **Logotipo:** o cliente fornece o logotipo em boa qualidade e autoriza o uso no site.
- **Contatos e Pix:** o cliente fornece o WhatsApp, telefone, e-mail, Instagram, chave Pix, titular e, se houver, CNPJ. Esses dados serão usados no site.
- **Conteúdo dos animais:** os dados e as fotos de cada animal são de responsabilidade do contribuinte ou do administrador que faz o cadastro; a equipe revisa antes de publicar.
- **Design:** o desenvolvedor segue a identidade visual da Patinhas Unidas (cores, formas, cartões, botões e ícones) e faz os ajustes necessários para as páginas e para o painel. Não está prevista a criação de uma nova marca ou de um manual de identidade visual.
- **Revisão:** o cliente valida os textos, as imagens e o resultado das páginas antes da publicação.
- **Publicação:** o site será publicado somente com textos, fotos e dados reais.
- **Direitos autorais:** o cliente confirma que os textos, fotos e demais materiais enviados podem ser publicados no site.
- **Ajustes de conteúdo:** pequenas correções de texto e troca de imagens podem ser feitas pelo cliente ou pela equipe, conforme o combinado; a produção de conteúdo novo não faz parte deste escopo.

## g) Não está incluído

- Aplicativo para celular (Android ou iOS).
- Doação online automática, cobrança, assinatura ou processamento de pagamento dentro do site; a doação continua sendo feita pelo Pix e pelo WhatsApp.
- Produção de textos, fotos, vídeos, logotipo ou material gráfico.
- Gestão de redes sociais, anúncios pagos ou campanhas de marketing.
- Integração automática com a API do WhatsApp, Instagram ou outros aplicativos de mensagem.
- Sistema financeiro, contábil, emissão de recibo ou nota fiscal.
- Sistema completo de gestão de denúncias e de pedidos de ajuda na Fase 1; eles podem entrar na Fase 2.
- Migração automática de dados do Instagram, de planilhas ou de conversas.
- Consultoria jurídica ou elaboração de política de privacidade por advogado; o cliente fornece o conteúdo jurídico e o desenvolvedor implementa no site.
- Hospedagem, domínio e serviços de terceiros.
- Manutenção evolutiva, suporte contínuo e novas funcionalidades depois da entrega, salvo acordo separado.
- Versão em outros idiomas.
- Integração com sistemas de pagamento, ERPs ou outros sistemas internos.
- Testes com usuários reais, pesquisa de satisfação ou treinamento presencial da equipe.
- Página de “pedidos de ajuda” com acompanhamento de status na Fase 1.
- Painel de conteúdo completo (CMS) na Fase 1.

## h) Fase 1 e Fase 2

### Fase 1 — o que entra primeiro

A Fase 1 concentra o que é necessário para o site funcionar com dados reais e para o fluxo principal de adoção sair do papel:

1. **Site institucional:** publicação com textos, fotos, contatos e Pix reais; correção de links; revisão de acessibilidade e de compartilhamento.
2. **Vitrine de animais:** lista, filtros, busca, detalhes do animal e compartilhamento.
3. **Pedido de adoção:** formulário sem cadastro, registro do pedido, protocolo, consulta por CPF + protocolo e status.
4. **Conta do contribuinte:** cadastro, login, recuperação de senha, perfil e área “Meus animais”.
5. **Cadastro de animais:** inclusão e edição de dados, fotos, saúde, características, local e disponibilidade.
6. **Aprovação e moderação:** o administrador aprova ou recusa animais e mantém a lista organizada.
7. **Fila de adoções:** painel com pedidos, filtros, status, justificativa de indeferimento e contato pelo WhatsApp.
8. **Regras do processo:** vários interessados no mesmo animal, retirada do animal adotado da vitrine e responsabilidade de cada um pelos seus animais.
9. **Doação, voluntariado e denúncias:** páginas com dados reais, conteúdo revisado e canais de contato atualizados.
10. **Privacidade e segurança:** aviso de LGPD, consentimento, controle de acesso, backup e rotina de restauração.

### Fase 2 — o que pode ficar para depois

A Fase 2 organiza os processos secundários e melhora a operação e a transparência:

- Página e formulário de **pedidos de ajuda**, com registro e acompanhamento.
- Registro e acompanhamento de **denúncias** feitas pelo site.
- **Notificações** por e-mail ou WhatsApp quando o status do pedido mudar.
- **Relatórios e painel de indicadores:** adoções por período, pedidos por status, animais cadastrados e tempo médio de análise.
- **Painel de conteúdo (CMS)** para a equipe editar textos, fotos e contatos sem programador.
- **Acompanhamento pós-adoção:** lembretes, confirmação de castração e atualização do tutor.
- **Melhorias na transparência:** relatórios de doações, comprovantes e destinação dos recursos.
- **Busca avançada, favoritos e comparação de animais.**
- **Ninhadas e grupos de animais** no mesmo cadastro, se o cliente definir essa regra.
- **Integração com Instagram e WhatsApp** para divulgação e avisos.
- **Analytics, aviso de cookies e melhorias de SEO.**

### Critério de priorização

- **Essencial:** sem essa funcionalidade, o fluxo de adoção não funciona ou o site não pode ser publicado com segurança.
- **Desejável:** melhora a experiência, a organização ou a transparência, mas pode entrar depois sem travar o processo principal.

---

## Resumo executivo

O projeto entrega um site que reúne as informações da Patinhas Unidas em um só lugar e organiza o fluxo de adoção. O adotante solicita, recebe protocolo e acompanha o status; o contribuinte cadastra e acompanha seus animais; o administrador aprova, organiza a fila e registra justificativas. A Fase 1 entrega esse fluxo com dados reais, segurança, backup e aviso de privacidade. A Fase 2 amplia com pedidos de ajuda, denúncias, notificações, relatórios e painel de conteúdo.



