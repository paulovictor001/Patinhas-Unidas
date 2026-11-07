// Conteúdo estático do site — não há CMS. Tudo que aparece na página é
// definido neste arquivo: edite textos, listas e imagens diretamente aqui.
// Imagens: coloque o arquivo em `src/assets`, importe e use no campo
// (ex.: `import foto from "../assets/foto.jpg"` → `foto: { src: foto, alt: "..." }`).
// Contato/WhatsApp/Pix seguem placeholders — validar os reais com a ONG.

import filhote from "../assets/filhote.jpg";
import fundo from "../assets/fundo.jfif";
import padrao from "../assets/Gemini_Generated_Image_k683qzk683qzk683.jfif";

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
  icone?: string;
  imagemIcone?: Imagem;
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
}

export interface PaginaInicial {
  heroSlides: Imagem[];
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

export interface PaginaAdocao {
  heroImagem?: Imagem;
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
  ajudaTitulo: string;
  ajudaDescricao: string;
  formasDinheiroTitulo: string;
  formasDinheiroDescricao: string;
  formasRecursosTitulo: string;
  formasRecursosDescricao: string;
  pixTitulo: string;
  pixDescricao: string;
  /** QR Code do Pix. Enquanto vazio, o bloco exibe "QR Code em breve". */
  pixQrCode?: Imagem;
}

export const site = {
  nome: "Patinhas Unidas PP",
  tagline: "Resgate, cuidado e adoção responsável",
  descricao:
    "Somos um grupo de protetores de animais. Resgatamos, cuidamos e encaminhamos cães e gatos para lares responsáveis — e precisamos da sua ajuda para continuar.",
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
}

export const navItems: NavItem[] = [
  { href: "/", label: "Início" },
  { href: "/#quem-somos", label: "Quem Somos" },
  { href: "/#objetivos", label: "Objetivos" },
  { href: "/#trabalhos", label: "Trabalhos" },
  { href: "/animais", label: "Adoção" },
  { href: "/doacao", label: "Doação" },
  { href: "/voluntariado", label: "Voluntariado" },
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
};

export const objetivos: Objetivo[] = [
  {
    titulo: "Proteção dos animais",
    descricao: "Resgate e defesa de cães e gatos em situação de risco.",
    icone: "♥",
  },
  {
    titulo: "Atendimento a quem precisa",
    descricao: "Cuidado e assistência a animais em situação de necessidade.",
    icone: "●",
  },
  {
    titulo: "Adoção responsável",
    descricao: "Encaminhamento para lares avaliados, com Termo de Adoção Responsável.",
    icone: "✚",
  },
];

export const trabalhos: Trabalho[] = [
  {
    titulo: "Resgate de animais",
    descricao:
      "Deslocamento até o local para prestar assistência básica ao animal em risco.",
  },
  {
    titulo: "Pedidos de ajuda",
    descricao:
      "Recebimento e triagem de pedidos da comunidade com foto, endereço e contato.",
  },
  {
    titulo: "Denúncias",
    descricao:
      "Verificação de denúncias sobre condições dos animais, com visita ao local.",
  },
  {
    titulo: "Cuidados diários",
    descricao: "Alimentação, banho, higiene e acompanhamento da saúde.",
  },
  {
    titulo: "Encaminhamento para adoção",
    descricao: "Análise do interessado e assinatura do Termo de Adoção Responsável.",
  },
  {
    titulo: "Busca por recursos",
    descricao: "Campanhas de doação para custear ração, remédios e castrações.",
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
    descricaoCurta:
      "Precisa de espaço e rotina de passeios. Ideal para família ativa. (dado fictício)",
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
  { titulo: "Medicamentos", descricao: "Tratamentos, vacinas e emergências.", icone: "●" },
  { titulo: "Castração", descricao: "Cirurgias para controle populacional e saúde.", icone: "✚" },
  { titulo: "Vermifugação", descricao: "Protocolos preventivos regulares.", icone: "♥" },
  { titulo: "Saúde", descricao: "Consultas veterinárias e exames.", icone: "●" },
  { titulo: "Coleiras e acessórios", descricao: "Coleiras, guias e itens de manejo.", icone: "✚" },
  { titulo: "Higiene e limpeza", descricao: "Banhos, areia, produtos de limpeza.", icone: "♥" },
];

export const passosDoacao: string[] = [
  "Escolha o valor que puder contribuir — qualquer ajuda importa.",
  "Doe via Pix usando a chave abaixo ou chame no WhatsApp.",
  "Envie o comprovante pelo Instagram ou WhatsApp para agradecermos.",
];

// Slides do carrossel do hero (conteúdo mocado).
export const paginaInicial: PaginaInicial = {
  heroSlides: [
    { src: filhote, alt: "Filhote resgatado pela Patinhas Unidas" },
    { src: fundo, alt: "Padrão de patinhas — Patinhas Unidas" },
    { src: padrao, alt: "Patas da Patinhas Unidas" },
  ],
  quemSomosTitulo: "Um pequeno grupo com um grande propósito",
  quemSomosDescricao:
    "A Patinhas Unidas é formada por protetores que resgatam, cuidam e encaminham animais para adoção responsável.",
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
  heroImagem: { src: filhote, alt: "Filhote ilustrado aguardando adoção" },
  listaTitulo: "Animais disponíveis para adoção",
  listaDescricao:
    "Conheça os animais do nosso espaço. Use os filtros para encontrar seu novo companheiro.",
  porQueAdotarTitulo: "Por que adotar?",
  porQueAdotarDescricao:
    "Adotar salva duas vidas: a do animal que ganha um lar e a do próximo que ocupa seu lugar no espaço.",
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
  ajudaTitulo: "Como sua doação ajuda",
  ajudaDescricao:
    "Ração, remédios, castração e cuidados de saúde dependem de doações. Cada contribuição vira cuidado direto.",
  formasDinheiroTitulo: "Doação em dinheiro",
  formasDinheiroDescricao:
    "Via Pix ou WhatsApp. Qualquer valor ajuda a manter alimentação, saúde e bem-estar.",
  formasRecursosTitulo: "Doação de recursos",
  formasRecursosDescricao:
    "Ração, medicamentos, coleiras, produtos de higiene e outros itens de cuidado. Chame no WhatsApp para combinar a entrega.",
  pixTitulo: "Doe via PIX",
  pixDescricao: "Escaneie o QR Code ou copie a chave abaixo.",
};

export const paginaVoluntariado = {
  ajudaTitulo: "Precisamos da sua ajuda",
  ajudaDescricao:
    "O trabalho da Patinhas Unidas é feito por protetores voluntários. Venha somar com tempo, cuidado e carinho.",
  formTitulo: "Preencha e seja voluntário",
  formDescricao:
    "Conte pra gente como você quer ajudar. O preenchimento não significa vínculo automático.",
};

export function idadeTexto(animal: Pick<Animal, "idade" | "idadeValor" | "idadeUnidade">): string {
  if (typeof animal.idadeValor === "number" && animal.idadeUnidade) {
    return `${animal.idadeValor} ${animal.idadeUnidade === "meses" ? (animal.idadeValor === 1 ? "mês" : "meses") : animal.idadeValor === 1 ? "ano" : "anos"}`;
  }
  return animal.idade;
}
