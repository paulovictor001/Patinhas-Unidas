// Conteúdo estático do site — não há CMS. Tudo que aparece na página é
// definido neste arquivo: edite textos, listas e imagens diretamente aqui.
// Imagens: coloque o arquivo em `src/assets`, importe e use no campo
// (ex.: `import foto from "../assets/foto.jpg"` → `foto: { src: foto, alt: "..." }`).
// Contato/WhatsApp/Pix seguem placeholders — validar os reais com a ONG.

import heroDesktop from "../assets/hero_desktop_sem_cachorro.png";
import heroAnimais from "../assets/animais-img-hero.webp";
import abrigoIcone from "../assets/abrigo-de-animais.png";
import animalIcone from "../assets/animal.png";
import cachorroIcone from "../assets/cachorro.png";
import casaAnimaisIcone from "../assets/casa-de-animais.png";
import cuidadoAnimalIcone from "../assets/cuidado-animal.png";
import comidaIcone from "../assets/comida.png";
import filhoteViraLata from "../assets/filhote-de-vira-lata.avif";
import imagemPet1 from "../assets/pet1.jpeg";
import imagemTrabalho2 from "../assets/img-ficticia-2.jfif";
import imagemTrabalho3 from "../assets/img-ficticia-3.jpg";
import viraLata2 from "../assets/viralata2.jfif";
import viraLata3 from "../assets/viralata3.jfif";
import { routes } from "../lib/routes";

/** Imagem local: `src` é o valor importado de `src/assets` (ou uma URL). */
export interface Imagem {
  src: string;
  alt?: string;
}

export interface Animal {
  id: string;
  codigo: string;
  nome: string;
  tipo: "cachorro" | "gato";
  idade: string;
  idadeValor: number;
  idadeUnidade: "anos" | "meses";
  raca: string;
  dataRegistro: string;
  sexo: "macho" | "fêmea";
  personalidade: string;
  condicaoFisica: string;
  saude: string;
  castrado: boolean;
  vermifugado: boolean;
  descricaoCurta: string;
  /** Sem foto, o card e a página de detalhes exibem a inicial do nome. */
  foto?: Imagem;
}

export interface NavItem {
  href: string;
  label: string;
}

export interface MenuLink extends NavItem {
  children?: NavItem[];
}

export interface Objetivo {
  titulo: string;
  descricao: string;
  imagemIcone: Imagem;
}

export interface Trabalho {
  titulo: string;
  descricao: string;
  imagem?: Imagem;
}

export interface UsoDoacao {
  titulo: string;
  descricao: string;
  icone?: string;
  imagemIcone?: Imagem;
}

export interface ContatoResolved {
  instagramUrl: string;
  instagramLabel: string;
  whatsappNumero: string;
  whatsappUrl: string;
  whatsappLabel: string;
  telefone: string;
  email: string;
  pixChave: string;
  /** Titular exibido junto à chave Pix. */
  pixTitular: string;
  /** CNPJ exibido junto à chave Pix (placeholder até validação com a ONG). */
  pixCnpj: string;
}

export interface PaginaInicial {
  heroSlides: SlideHero[];
  quemSomosTitulo: string;
  quemSomosDescricao: string;
  quemSomosImagem?: Imagem;
  quemSomosCartoes: { titulo: string; descricao: string }[];
  objetivosTitulo: string;
  objetivosDescricao: string;
  trabalhosTitulo: string;
  trabalhosDescricao: string;
  adocaoNota: string;
  doacaoPixRotulo: string;
  transparenciaTitulo: string;
  transparenciaDescricao: string;
  transparenciaImagem?: Imagem;
  contatoTitulo: string;
  contatoDescricao: string;
  rodapeResumo: string;
  rodapeDireitos: string;
}

export interface SlideHero extends Imagem {
  titulo?: string;
  descricao?: string;
  chamada?: string;
  destinoChamada?: string;
  imagemSobreposta?: Imagem;
}

export interface PaginaAdocao {
  heroTitulo: string;
  heroDestaque: string;
  heroDescricao: string;
  heroImagem?: Imagem;
  heroTopicos: string[];
  heroCartaoTexto: string;
  listaTitulo: string;
  listaDescricao: string;
  porQueAdotarTitulo: string;
  porQueAdotarDescricao: string;
  processoTitulo: string;
  processoDescricao: string;
  processoPassos: string[];
  formDescricao: string;
}

export interface PaginaDoacao {
  heroTitulo: string;
  heroDestaque: string;
  heroDescricao: string;
  heroImagem?: Imagem;
  heroTopicos: string[];
  heroCartaoTexto: string;
  ajudaTitulo: string;
  ajudaDescricao: string;
  ajudaCartoes: { titulo: string; descricao: string; imagem: Imagem }[];
  ajudaDestaque: string;
  ajudaBotao: string;
  formasDinheiroTitulo: string;
  formasDinheiroDescricao: string;
  formasRecursosTitulo: string;
  formasRecursosDescricao: string;
  pixTitulo: string;
  pixDescricao: string;
  /** QR Code do Pix. Enquanto vazio, o bloco exibe "QR Code em breve". */
  pixQrCode?: Imagem;
}

export interface CanalDenuncia {
  titulo: string;
  /** Número, sigla ou serviço que identifica o canal. */
  contato: string;
  descricao: string;
  quandoUsar: string;
  /** Quando informado, o card exibe um link `tel:`. */
  telefone?: string;
  /** Chave do ícone mapeada em `DenunciasPage`. */
  icone: string;
}

export interface SecaoInformacao {
  titulo: string;
  itens: string[];
}

export interface PassoDenuncia {
  titulo: string;
  descricao: string;
}

export interface PaginaDenuncias {
  heroTitulo: string;
  heroDestaque: string;
  heroDescricao: string;
  heroImagem?: Imagem;
  heroTopicos: string[];
  porQueTitulo: string;
  porQueDescricao: string;
  porQueCartoes: { titulo: string; descricao: string; icone: string }[];
  porQueDestaque: string;
  porQueComplemento: string;
  canaisTitulo: string;
  canaisDescricao: string;
  canais: CanalDenuncia[];
  canaisAviso: string;
  passosTitulo: string;
  passosDescricao: string;
  passos: PassoDenuncia[];
  informacoesTitulo: string;
  informacoesDescricao: string;
  informacoesSecoes: SecaoInformacao[];
  informacoesNota: string;
  checklistTitulo: string;
  checklistDescricao: string;
  checklistArquivo: string;
  checklistBotao: string;
  checklistItens: string[];
  checklistInfo: string;
  ajudaTitulo: string;
  ajudaDescricao: string;
  ajudaTopicos: string[];
  ajudaBotao: string;
  ajudaMensagem: string;
  ajudaNota: string;
}

export const site = {
  nome: "Patinhas Unidas PP",
  tagline: "Resgate, cuidado e adoção responsável",
  descricao:
    "Somos um grupo de protetores de animais. Resgatamos, cuidamos e encaminhamos cães e gatos para lares responsáveis, e precisamos da sua ajuda para continuar.",
};

export interface SiteContent {
  site: typeof site;
  contato: ContatoResolved;
  objetivos: Objetivo[];
  trabalhos: Trabalho[];
  animais: Animal[];
  comoUtilizamos: UsoDoacao[];
  passosDoacao: string[];
  pagina: PaginaInicial;
  paginaAdocao: PaginaAdocao;
  paginaDoacao: PaginaDoacao;
  paginaDenuncias: PaginaDenuncias;
}

export const navItems: NavItem[] = [
  { href: "/", label: "Início" },
  { href: "/#quem-somos", label: "Quem Somos" },
  { href: "/#objetivos", label: "Objetivos" },
  { href: "/#trabalhos", label: "Trabalhos" },
  { href: "/animais", label: "Adoção" },
  { href: "/doacao", label: "Doação" },
  { href: "/voluntariado", label: "Voluntariado" },
  { href: "/denuncias", label: "Denúncias" },
  { href: "/#transparencia", label: "Transparência" },
  { href: "/#contato", label: "Contato" },
];

// Menu da navbar desktop — estrutura inspirada no template Anity de referência:
// links diretos + dropdowns (Sobre, Ajudar) com submenu em shadow-box.
export const siteMenu: MenuLink[] = [
  { href: "/", label: "Início" },
  {
    href: "/#quem-somos",
    label: "Sobre",
    children: [
      { href: "/#quem-somos", label: "Quem Somos" },
      { href: "/#objetivos", label: "Objetivos" },
      { href: "/#trabalhos", label: "Trabalhos" },
      { href: "/#transparencia", label: "Transparência" },
    ],
  },
  { href: "/animais", label: "Adoção" },
  {
    href: "/doacao",
    label: "Doação",
    children: [
      { href: "/doacao", label: "Como doar" },
      { href: "/#transparencia", label: "Transparência" },
    ],
  },
  { href: "/voluntariado", label: "Voluntariado" },
  { href: "/denuncias", label: "Denúncias" },
  { href: "/#contato", label: "Contato" },
];

// Instagram oficial da ONG. WhatsApp, Pix e fichas seguem fictícios.
export const contato: ContatoResolved = {
  instagramUrl: "https://www.instagram.com/patinhasunidaspp/",
  instagramLabel: "@patinhasunidaspp",
  whatsappNumero: "5511999990000",
  whatsappUrl:
    "https://wa.me/5511999990000?text=Ol%C3%A1!%20Quero%20conhecer%20o%20trabalho%20da%20Patinhas%20Unidas.",
  whatsappLabel: "(11) 99999-0000",
  telefone: "(11) 99999-0000",
  email: "contato@patinhasunidas.exemplo.org",
  pixChave: "doe@patinhasunidas.exemplo.org",
  pixTitular: "Patinhas Unidas PP",
  pixCnpj: "CNPJ a confirmar",
};

export const objetivos: Objetivo[] = [
  {
    titulo: "Proteção dos animais",
    descricao: "Resgate e defesa de cães e gatos em situação de risco.",
    imagemIcone: {
      src: cuidadoAnimalIcone,
      alt: "Coração com animais representando a proteção animal",
    },
  },
  {
    titulo: "Atendimento a quem precisa",
    descricao: "Cuidado e assistência a animais em situação de necessidade.",
    imagemIcone: {
      src: cachorroIcone,
      alt: "Silhueta de cachorro com um coração",
    },
  },
  {
    titulo: "Adoção responsável",
    descricao: "Encaminhamento para lares avaliados, com Termo de Adoção Responsável.",
    imagemIcone: {
      src: casaAnimaisIcone,
      alt: "Casa com um osso representando um lar para animais",
    },
  },
];

export const trabalhos: Trabalho[] = [
  {
    titulo: "Pedidos de ajuda",
    descricao:
      "Recebimento e triagem de pedidos da comunidade com foto, endereço e contato.",
    imagem: {
      src: imagemTrabalho3,
      alt: "Protetora cercada por cães durante os cuidados",
    },
  },
  {
    titulo: "Denúncias",
    descricao:
      "Verificação de denúncias sobre condições dos animais, com visita ao local.",
    imagem: {
      src: imagemPet1,
      alt: "Mão acolhendo a pata de um cão",
    },
  },
  {
    titulo: "Cuidados diários",
    descricao: "Alimentação, banho, higiene e acompanhamento da saúde.",
    imagem: {
      src: imagemTrabalho2,
      alt: "Cão recebendo atenção de uma pessoa",
    },
  },
  {
    titulo: "Encaminhamento para adoção",
    descricao: "Análise do interessado e assinatura do Termo de Adoção Responsável.",
    imagem: {
      src: imagemTrabalho3,
      alt: "Cães acompanhados por uma protetora",
    },
  },
  {
    titulo: "Busca por recursos",
    descricao: "Campanhas de doação para custear ração, remédios e castrações.",
    imagem: {
      src: imagemPet1,
      alt: "Pessoa segurando com carinho a pata de um cão",
    },
  },
];

// Animais disponíveis para adoção (dados mocados). Para exibir foto no card,
// adicione a imagem em `src/assets` e use `foto: { src: foto, alt: "Foto de X" }`.
export const animais: Animal[] = [
  {
    id: "mel",
    codigo: "100001",
    nome: "Mel",
    tipo: "cachorro",
    idade: "2 anos",
    idadeValor: 2,
    idadeUnidade: "anos",
    raca: "SRD",
    dataRegistro: "2025-01-10",
    sexo: "fêmea",
    personalidade: "Dócil e companheira",
    condicaoFisica: "Porte médio, saudável",
    saude: "Vacinada",
    castrado: true,
    vermifugado: true,
    foto: { src: viraLata3, alt: "Cão branco sem raça definida em um jardim" },
    descricaoCurta:
      "Resgatada filhote, adora passear e se dá bem com crianças. (dado fictício)",
  },
  {
    id: "thor",
    codigo: "100002",
    nome: "Thor",
    tipo: "cachorro",
    idade: "1 ano",
    idadeValor: 1,
    idadeUnidade: "anos",
    raca: "SRD",
    dataRegistro: "2025-02-15",
    sexo: "macho",
    personalidade: "Brincalhão e cheio de energia",
    condicaoFisica: "Porte grande, saudável",
    saude: "Vacinado",
    castrado: false,
    vermifugado: true,
    foto: { src: viraLata2, alt: "Cão sem raça definida ao lado de uma pessoa" },
    descricaoCurta:
      "Precisa de espaço e rotina de passeios. Ideal para família ativa. (dado fictício)",
  },
  {
    id: "luna",
    codigo: "100005",
    nome: "Luna",
    tipo: "cachorro",
    idade: "6 meses",
    idadeValor: 6,
    idadeUnidade: "meses",
    raca: "SRD",
    dataRegistro: "2025-05-12",
    sexo: "fêmea",
    personalidade: "Brincalhona e carinhosa",
    condicaoFisica: "Filhote, saudável",
    saude: "Em acompanhamento veterinário",
    castrado: false,
    vermifugado: true,
    foto: {
      src: filhoteViraLata,
      alt: "Filhote de cão sem raça definida",
    },
    descricaoCurta:
      "Filhote curiosa que procura uma família para crescer com carinho. (dado fictício)",
  },
  {
    id: "mia",
    codigo: "100003",
    nome: "Mia",
    tipo: "gato",
    idade: "8 meses",
    idadeValor: 8,
    idadeUnidade: "meses",
    raca: "SRD",
    dataRegistro: "2025-03-20",
    sexo: "fêmea",
    personalidade: "Carinhosa e tranquila",
    condicaoFisica: "Pequeno porte, saudável",
    saude: "Sem doenças conhecidas",
    castrado: true,
    vermifugado: true,
    descricaoCurta:
      "Acostumada com ambiente interno, usa caixinha de areia. (dado fictício)",
  },
  {
    id: "simba",
    codigo: "100004",
    nome: "Simba",
    tipo: "gato",
    idade: "3 anos",
    idadeValor: 3,
    idadeUnidade: "anos",
    raca: "SRD",
    dataRegistro: "2025-04-05",
    sexo: "macho",
    personalidade: "Calmo e independente",
    condicaoFisica: "Porte médio, saudável",
    saude: "FIV/FELV negativo",
    castrado: true,
    vermifugado: true,
    descricaoCurta:
      "Companhia calma para apartamento. Gosta de janelas e sonecas. (dado fictício)",
  },
];

export const comoUtilizamos: UsoDoacao[] = [
  { titulo: "Alimentação", descricao: "Ração e alimentação diária dos animais.", icone: "♥" },
  {
    titulo: "Saúde veterinária",
    descricao: "Consultas, exames, medicamentos, vacinas e atendimento em emergências.",
    icone: "●",
  },
  {
    titulo: "Prevenção e castração",
    descricao: "Cirurgias para controle populacional e saúde, além de protocolos de vermifugação.",
    icone: "✚",
  },
  {
    titulo: "Higiene e itens de manejo",
    descricao: "Banhos, areia, produtos de limpeza, coleiras, guias e outros itens de manejo.",
    icone: "✚",
  },
];

export const passosDoacao: string[] = [
  "Escolha o valor que puder contribuir, qualquer ajuda importa.",
  "Doe via Pix usando a chave abaixo ou chame no WhatsApp.",
  "Envie o comprovante pelo Instagram ou WhatsApp para agradecermos.",
];

// Slides do carrossel do hero. Slides podem ser apenas imagem ou incluir apresentação e chamada.
export const paginaInicial: PaginaInicial = {
  heroSlides: [
    {
      src: heroDesktop,
      alt: "Fundo ilustrado em creme com detalhes de patinhas e ossos",
      titulo: "Patinhas Unidas: cuidado e proteção para cães e gatos",
      descricao:
        "Somos um grupo de protetores voluntários que acolhe animais e trabalha para encontrar para cada um um lar responsável.",
      chamada: "Conheça os animais",
      destinoChamada: routes.animals,
      imagemSobreposta: {
        src: heroAnimais,
        alt: "Um cachorro e um gato acolhidos juntos",
      },
    },
  ],
  quemSomosTitulo: "Um pequeno grupo com um grande propósito",
  quemSomosDescricao:
    "A Patinhas Unidas é formada por protetores voluntários que resgatam, cuidam e encaminham animais para adoção responsável. O grupo também recebe pedidos de ajuda e denúncias, organiza os cuidados diários e acompanha cada etapa da adoção. Com o apoio de voluntários e doações, busca oferecer proteção e um novo começo para cães e gatos.",
  quemSomosCartoes: [
    {
      titulo: "O que fazemos",
      descricao:
        "Mantemos um espaço com 4 animais (dado fictício), com alimentação, banho e cuidados gerais, além de atender pedidos de ajuda e denúncias recebidos pelo Instagram.",
    },
    {
      titulo: "Quem está envolvido",
      descricao:
        "Protetores voluntários responsáveis por receber solicitações, analisar interessados em adoção, realizar atendimentos e buscar recursos para os cuidados.",
    },
    {
      titulo: "Por que importa",
      descricao:
        "Cada adoção libera espaço e recursos para ajudar o próximo animal. Hoje o foco é adotar os animais do espaço e levantar doações para castração, remédios e ração.",
    },
  ],
  objetivosTitulo: "Proteção, saúde e adoção responsável",
  objetivosDescricao: "Três frentes que guiam o trabalho da Patinhas Unidas.",
  trabalhosTitulo: "Como atuamos na prática",
  trabalhosDescricao: "Do resgate ao encaminhamento para adoção, entenda o passo a passo.",
  adocaoNota:
    "Dados e fotos fictícios para validação do layout. Adoção para maiores de 18 anos, mediante análise.",
  doacaoPixRotulo: "Chave Pix (fictícia)",
  transparenciaTitulo: "Como utilizamos as doações",
  transparenciaDescricao:
    "Cada contribuição vira cuidado direto: alimentação, saúde e bem-estar dos animais.",
  contatoTitulo: "Fale com a Patinhas Unidas",
  contatoDescricao: "Hoje o principal canal é o Instagram. Chame também pelo WhatsApp ou email.",
  rodapeResumo: "Resgate, cuidado e adoção responsável. (textos fictícios para validação do layout)",
  rodapeDireitos: "Site institucional (Etapa 1, conteúdo fictício). Todos os direitos reservados.",
};

export const paginaAdocao: PaginaAdocao = {
  heroTitulo: "Adotar muda duas vidas:",
  heroDestaque: "a do animal e a sua.",
  heroDescricao:
    "Todos os animais da Patinhas Unidas são resgatados, cuidados e acompanhados antes de irem para um novo lar. Encontre seu novo melhor amigo e dê a ele uma segunda chance.",
  heroTopicos: [
    "Animais resgatados e cuidados",
    "Acompanhamento antes e depois da adoção",
    "Adoção para maiores de 18 anos",
  ],
  heroCartaoTexto: "Adotar salva duas vidas: a do animal e a do próximo que ocupa seu lugar.",
  listaTitulo: "Animais disponíveis para adoção",
  listaDescricao:
    "Conheça os animais do nosso espaço. Use os filtros para encontrar seu novo companheiro.",
  porQueAdotarTitulo: "Por que adotar?",
  porQueAdotarDescricao:
    "Quando você adota, um animal encontra um lar e abre espaço para que outro também receba cuidado. Conheça cada história e descubra com calma quem pode fazer parte da sua vida.",
  processoTitulo: "Processo de adoção",
  processoDescricao: "Entenda as etapas do processo de adoção antes de preencher o formulário.",
  processoPassos: [
    "Escolha um animal na lista e abra a página de detalhes.",
    "Clique em adotar e preencha o formulário com seus dados.",
    "Envie pelo WhatsApp e aguarde a análise da Patinhas Unidas.",
    "Se aprovado, assine o Termo de Adoção Responsável.",
  ],
  formDescricao:
    "Preencha seus dados para iniciar o processo. O preenchimento não significa aprovação automática.",
};

export const paginaDoacao: PaginaDoacao = {
  heroTitulo: "Sua doação vira",
  heroDestaque: "cuidado todos os dias.",
  heroDescricao:
    "Ração, remédios, castração e cuidados de saúde dependem de doações. Cada contribuição vira cuidado direto para os cães e gatos resgatados pela Patinhas Unidas.",
  heroImagem: {
    src: imagemTrabalho2,
    alt: "Voluntário interage com um cão durante uma atividade ao ar livre",
  },

  heroTopicos: [
    "Doação via Pix ou WhatsApp",
    "Valor voltado ao cuidado dos animais",
    "Também aceitamos ração e medicamentos",
  ],
  heroCartaoTexto: "Qualquer valor ajuda a garantir alimentação, saúde e bem-estar.",
  ajudaTitulo: "Como sua doação ajuda",
  ajudaDescricao:
    "Ração, remédios, castração e cuidados de saúde dependem de doações. Cada contribuição vira cuidado direto.",
  ajudaCartoes: [
    {
      titulo: "Alimentação",
      descricao: "Ração, água limpa e refeições diárias para cada animal resgatado.",
      imagem: { src: comidaIcone, alt: "Saco de ração com uma pata" },
    },
    {
      titulo: "Saúde",
      descricao: "Consultas, vacinas, vermifugação e medicamentos quando eles precisam.",
      imagem: { src: animalIcone, alt: "Frasco de cuidado para animais com uma pata" },
    },
    {
      titulo: "Castração",
      descricao:
        "Cirurgias que previnem doenças e controlam a população com responsabilidade.",
      imagem: { src: cuidadoAnimalIcone, alt: "Coração com cães e gatos" },
    },
    {
      titulo: "Acolhimento",
      descricao: "Um espaço seguro, com higiene e carinho, até a adoção responsável.",
      imagem: { src: abrigoIcone, alt: "Abrigo com uma pata" },
    },
  ],
  ajudaDestaque:
    "Toda contribuição importa: qualquer valor vira cuidado direto para os cães e gatos resgatados.",
  ajudaBotao: "Quero doar agora",
  formasDinheiroTitulo: "Doação em dinheiro",
  formasDinheiroDescricao:
    "Via Pix ou WhatsApp. Qualquer valor ajuda a manter alimentação, saúde e bem-estar.",
  formasRecursosTitulo: "Doação de recursos",
  formasRecursosDescricao:
    "Ração, medicamentos, coleiras, produtos de higiene e outros itens de cuidado. Chame no WhatsApp para combinar a entrega.",
  pixTitulo: "Doe via PIX",
  pixDescricao:
    "Copie a chave ou escaneie o QR Code. A doação cai direto na conta da ONG, sem intermediários.",
};

export interface PaginaVoluntariado {
  heroTitulo: string;
  heroDestaque: string;
  heroDescricao: string;
  heroImagem?: Imagem;
  heroTopicos: string[];
  heroCartaoTexto: string;
  formTitulo: string;
  formDescricao: string;
  formCartaoTitulo: string;
  formAviso: string;
  formAjudaTitulo: string;
  formAjudaItens: string[];
  formForneceTitulo: string;
  formForneceItens: string[];
  formConsentimento: string;
}

export const paginaVoluntariado: PaginaVoluntariado = {
  heroTitulo: "Doar tempo também é",
  heroDestaque: "um ato de cuidado.",
  heroDescricao:
    "O trabalho da Patinhas Unidas é feito por protetores voluntários. Venha somar com tempo, cuidado e carinho, cada ajuda faz diferença na vida dos animais.",
  heroImagem: {
    src: imagemTrabalho3,
    alt: "Voluntária cercada por cães resgatados",
  },
  heroTopicos: [
    "Feito por protetores voluntários",
    "Diferentes formas de ajudar",
    "Conversa e orientação antes de começar",
  ],
  heroCartaoTexto: "Tempo e carinho também salvam vidas.",
  formTitulo: "Preencha e seja voluntário",
  formDescricao:
    "Você não precisa ter experiência prévia. Com cerca de 2 horas por semana já faz muita diferença, conte pra gente como você pode ajudar.",
  formCartaoTitulo: "Formulário para voluntários",
  formAviso:
    "Após enviar, a equipe entrará em contato pelo WhatsApp. O preenchimento não significa vínculo automático.",
  formAjudaTitulo: "Como você pode ajudar",
  formAjudaItens: [
    "Divulgar o trabalho da Patinhas Unidas no seu bairro e nas redes",
    "Orientar pessoas interessadas em adotar com responsabilidade",
    "Apoiar resgates, cuidados diários e eventos da ONG",
    "Ajudar em campanhas de doação de ração, remédios e castração",
  ],
  formForneceTitulo: "O que a ONG fornece",
  formForneceItens: [
    "Orientação e acompanhamento antes de começar",
    "Materiais de divulgação e apoio da equipe",
    "Rotina organizada para cada frente de trabalho",
    "Um time acolhedor que cuida junto",
  ],
  formConsentimento:
    "Concordo que meus dados sejam usados apenas para a organização do voluntariado na Patinhas Unidas.",
};

// Página de denúncias: guia educativo e canal de apoio. Os canais oficiais
// são genéricos e nacionais/estaduais — confirme a disponibilidade no
// município antes de publicar (não há números ou endereços inventados aqui).
export const paginaDenuncias: PaginaDenuncias = {
  heroTitulo: "Denunciar é um ato de cuidado.",
  heroDestaque: "Sua voz pode salvar uma vida.",
  heroDescricao:
    "Maus-tratos não são normais e não devem ser ignorados. Reunimos o passo a passo, os canais oficiais e o apoio que você precisa para agir com segurança.",
  heroImagem: {
    src: imagemPet1,
    alt: "Mão acolhe a pata de um cão em sinal de cuidado",
  },
  heroTopicos: [
    "Orientação passo a passo",
    "Acolhimento sem julgamentos",
    "Canais oficiais de denúncia",
  ],
  porQueTitulo: "Por que denunciar?",
  porQueDescricao:
    "A denúncia interrompe o sofrimento e responsabiliza quem maltrata. Quando ninguém age, a violência tende a continuar.",
  porQueCartoes: [
    {
      titulo: "Interrompe o sofrimento",
      descricao:
        "Uma denúncia pode fazer com que o animal receba cuidado e saia de uma situação de risco.",
      icone: "coracao",
    },
    {
      titulo: "Protege quem não pode falar",
      descricao:
        "Animais dependem de nós. Sua atitude pode ser a única chance de ajuda que eles terão.",
      icone: "escudo",
    },
    {
      titulo: "Rompe o ciclo da violência",
      descricao:
        "A omissão mantém as situações acontecendo. Denunciar contribui para que elas não se repitam.",
      icone: "pata",
    },
  ],
  porQueDestaque: "Denunciar não é exagero: é responsabilidade coletiva.",
  porQueComplemento:
    "Maus-tratos a cães e gatos é crime previsto na Lei de Crimes Ambientais (Lei 9.605/1998), com penas ampliadas pela Lei 14.064/2020. Ainda assim, muitas situações seguem acontecendo por falta de denúncia. Fique atento a sinais como abandono, agressão, privação de água e comida, corrente curta, falta de abrigo e exploração.",
  canaisTitulo: "Canais de denúncia",
  canaisDescricao:
    "Escolha o canal mais adequado à situação. Em casos de risco imediato, a prioridade é a Polícia Militar.",
  canais: [
    {
      titulo: "Polícia Militar",
      contato: "190",
      descricao:
        "Atendimento de emergências e flagrantes de maus-tratos em andamento.",
      quandoUsar:
        "Quando o animal está em perigo imediato ou a agressão está acontecendo.",
      telefone: "190",
      icone: "escudo",
    },
    {
      titulo: "Disque Denúncia",
      contato: "181",
      descricao:
        "Canal de denúncias anônimas, disponível em diversos estados.",
      quandoUsar:
        "Quando você prefere não se identificar ou a situação não é uma emergência.",
      telefone: "181",
      icone: "megafone",
    },
    {
      titulo: "Delegacia Eletrônica de Proteção Animal",
      contato: "DEPAI",
      descricao:
        "Registro online de denúncias de maus-tratos em estados que oferecem o serviço.",
      quandoUsar:
        "Para formalizar a denúncia com fotos, endereço e documentos, sem sair de casa.",
      icone: "documento",
    },
    {
      titulo: "Polícia Civil",
      contato: "197",
      descricao:
        "Registro de boletim de ocorrência e acompanhamento da investigação.",
      quandoUsar:
        "Quando a denúncia precisa de registro formal ou você quer acompanhar o caso.",
      telefone: "197",
      icone: "delegacia",
    },
    {
      titulo: "Ministério Público",
      contato: "Promotoria do Meio Ambiente",
      descricao:
        "Recebe representações e atua na cobrança de providências dos órgãos públicos.",
      quandoUsar:
        "Quando a denúncia não foi atendida ou envolve omissão do poder público.",
      icone: "balanca",
    },
    {
      titulo: "Prefeitura e órgãos ambientais",
      contato: "CCZ / Meio Ambiente",
      descricao:
        "Atuam em casos de animais soltos, abandonados ou em risco sanitário.",
      quandoUsar:
        "Para situações que envolvem recolhimento, fiscalização ou saúde pública.",
      icone: "predio",
    },
  ],
  canaisAviso:
    "Canais e procedimentos podem variar conforme a cidade e o estado. Confirme a disponibilidade na sua região. Em caso de dúvida, fale com a Patinhas Unidas.",
  passosTitulo: "Como fazer a denúncia",
  passosDescricao:
    "Organize as informações, escolha o canal e acompanhe o retorno. O processo é mais simples do que parece.",
  passos: [
    {
      titulo: "Reúna o que souber",
      descricao:
        "Endereço, descrição, data e registros ajudam a localizar e entender a situação. Não precisa ter tudo.",
    },
    {
      titulo: "Escolha o canal adequado",
      descricao:
        "Risco imediato: 190. Denúncia anônima: 181. Registro formal: delegacia ou DEPAI.",
    },
    {
      titulo: "Registre a denúncia",
      descricao:
        "Descreva os fatos com clareza e informe o endereço. Guarde o número do protocolo, se houver.",
    },
    {
      titulo: "Acompanhe e peça apoio",
      descricao:
        "Se não houver retorno, procure o Ministério Público ou fale com a Patinhas Unidas.",
    },
  ],
  informacoesTitulo: "Informações que ajudam na denúncia",
  informacoesDescricao:
    "Quanto mais detalhes, mais fácil é localizar o animal e encaminhar a ocorrência. Mas lembre-se: você não precisa ter todas as informações para pedir ajuda.",
  informacoesSecoes: [
    {
      titulo: "Localização",
      itens: [
        "Endereço completo ou ponto de referência",
        "Bairro, cidade e, se possível, CEP",
        "Nome do local (residência, comércio, terreno etc.)",
      ],
    },
    {
      titulo: "O que está acontecendo",
      itens: [
        "Descrição objetiva da situação observada",
        "Há quanto tempo isso acontece, se souber",
      ],
    },
    {
      titulo: "Data e horário",
      itens: [
        "Data aproximada da ocorrência",
        "Horário em que costuma acontecer",
      ],
    },
    {
      titulo: "Sobre o animal",
      itens: [
        "Espécie, porte e características (cor, pelagem, marcas)",
        "Quantidade de animais envolvidos",
        "Condições em que o animal se encontra",
      ],
    },
    {
      titulo: "Possível responsável",
      itens: [
        "Nome ou características de quem maltrata, se souber",
        "Relação com o animal ou com o local",
      ],
    },
    {
      titulo: "Evidências",
      itens: [
        "Fotos e vídeos obtidos com segurança, sem se expor",
        "Anotações, áudios ou outros registros",
        "Nunca coloque sua segurança em risco para conseguir imagens",
      ],
    },
    {
      titulo: "Testemunhas",
      itens: [
        "Nome e contato de quem presenciou, se autorizado",
        "Pessoas que podem confirmar a situação",
      ],
    },
  ],
  informacoesNota:
    "Você não precisa ter todas as informações para procurar orientação. Se tiver apenas o endereço e uma descrição, já vale denunciar.",
  checklistTitulo: "Checklist de denúncia",
  checklistDescricao:
    "Baixe o checklist em PDF, marque o que já reuniu e organize suas anotações antes de entrar em contato com um canal oficial.",
  checklistArquivo: "/checklist-denuncia-patinhas-unidas.pdf",
  checklistBotao: "Baixar checklist de denúncia",
  checklistItens: [
    "Campos para marcar as informações reunidas",
    "Espaço para anotações e detalhes",
    "Canais oficiais e dicas de segurança",
    "Formato A4, para imprimir ou preencher no celular",
  ],
  checklistInfo: "PDF • 2 páginas • A4",
  ajudaTitulo: "Precisa de ajuda? Conte com a Patinhas Unidas",
  ajudaDescricao:
    "Se você não sabe por onde começar, tem medo de denunciar ou ficou em dúvida sobre o que informar, fale com a nossa equipe. A orientação é gratuita e sem julgamentos.",
  ajudaTopicos: [
    "Ajuda a identificar o canal mais adequado para o seu caso",
    "Orienta sobre as informações e os próximos passos",
    "Acolhe quem está inseguro ou nunca fez uma denúncia",
  ],
  ajudaBotao: "Pedir ajuda pelo WhatsApp",
  ajudaMensagem:
    "Olá! Preciso de ajuda para fazer uma denúncia de maus-tratos contra animais.",
  ajudaNota:
    "Atendimento feito por voluntários. Em situações de emergência, ligue imediatamente para o 190.",
};

export function idadeTexto(animal: Pick<Animal, "idade" | "idadeValor" | "idadeUnidade">): string {
  if (typeof animal.idadeValor === "number" && animal.idadeUnidade) {
    return `${animal.idadeValor} ${animal.idadeUnidade === "meses" ? (animal.idadeValor === 1 ? "mês" : "meses") : animal.idadeValor === 1 ? "ano" : "anos"}`;
  }
  return animal.idade;
}
