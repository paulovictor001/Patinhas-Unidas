# Proposta — Patinhas Unidas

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
