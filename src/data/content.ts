// Etapa 2: o conteúdo vem do Sanity (useSiteContent) com estes valores como
// fallback (CMS vazio/offline). `navItems` é a exceção: a navbar NÃO é
// gerenciada pelo CMS e permanece estática aqui.
// Contato/WhatsApp/Pix seguem placeholders — validar os reais com a ONG.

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
  foto?: {asset: {_ref: string; _type: string}; alt?: string};
}

export interface NavItem {
  href: string;
  label: string;
}

export const site = {
  nome: "Patinhas Unidas PP",
  tagline: "Resgate, cuidado e adoção responsável",
  descricao:
    "Somos um grupo de protetores de animais. Resgatamos, cuidamos e encaminhamos cães e gatos para lares responsáveis — e precisamos da sua ajuda para continuar.",
};

export const navItems: NavItem[] = [
  { href: "/", label: "Início" },
  { href: "/#quem-somos", label: "Quem Somos" },
  { href: "/#objetivos", label: "Objetivos" },
  { href: "/#trabalhos", label: "Trabalhos" },
  { href: "/animais", label: "Adoção" },
  { href: "/doacao", label: "Doação" },
  { href: "/#transparencia", label: "Transparência" },
  { href: "/#contato", label: "Contato" },
];

// Instagram oficial da ONG. WhatsApp, Pix e fichas seguem fictícios.
export const contato = {
  instagramUrl: "https://www.instagram.com/patinhasunidaspp/",
  instagramLabel: "@patinhasunidaspp",
  whatsappUrl:
    "https://wa.me/5511999990000?text=Ol%C3%A1!%20Quero%20conhecer%20o%20trabalho%20da%20Patinhas%20Unidas.",
  whatsappLabel: "(11) 99999-0000",
  telefone: "(11) 99999-0000",
  email: "contato@patinhasunidas.exemplo.org",
  pixChave: "doe@patinhasunidas.exemplo.org",
};

export function whatsappAdocaoUrl(nomeAnimal: string): string {
  const texto = encodeURIComponent(`Olá! Quero adotar o(a) ${nomeAnimal} 🐾`);
  return `https://wa.me/5511999990000?text=${texto}`;
}

export const objetivos: string[] = [
  "Proteção dos animais",
  "Atendimento a animais em situação de necessidade",
  "Adoção responsável",
  "Cuidados com a saúde dos animais",
  "Captação de recursos para manutenção dos cuidados",
];

export const trabalhos: { titulo: string; descricao: string }[] = [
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

export const comoUtilizamos: { titulo: string; descricao: string }[] = [
  { titulo: "Alimentação", descricao: "Ração e alimentação diária dos animais." },
  { titulo: "Medicamentos", descricao: "Tratamentos, vacinas e emergências." },
  { titulo: "Castração", descricao: "Cirurgias para controle populacional e saúde." },
  { titulo: "Vermifugação", descricao: "Protocolos preventivos regulares." },
  { titulo: "Saúde", descricao: "Consultas veterinárias e exames." },
  { titulo: "Coleiras e acessórios", descricao: "Coleiras, guias e itens de manejo." },
  { titulo: "Higiene e limpeza", descricao: "Banhos, areia, produtos de limpeza." },
];

export const passosDoacao: string[] = [
  "Escolha o valor que puder contribuir — qualquer ajuda importa.",
  "Doe via Pix usando a chave abaixo ou chame no WhatsApp.",
  "Envie o comprovante pelo Instagram ou WhatsApp para agradecermos.",
];

export function idadeTexto(animal: Pick<Animal, "idade" | "idadeValor" | "idadeUnidade">): string {
  if (typeof animal.idadeValor === "number" && animal.idadeUnidade) {
    return `${animal.idadeValor} ${animal.idadeUnidade === "meses" ? (animal.idadeValor === 1 ? "mês" : "meses") : animal.idadeValor === 1 ? "ano" : "anos"}`;
  }
  return animal.idade;
}

export const paginaAdocaoFallback = {
  listaEyebrow: "Adoção",
  listaTitulo: "Animais disponíveis para adoção",
  listaDescricao:
    "Conheça os animais do nosso espaço. Use os filtros para encontrar seu novo companheiro.",
  porQueAdotarTitulo: "Por que adotar?",
  porQueAdotarDescricao:
    "Adotar salva duas vidas: a do animal que ganha um lar e a do próximo que ocupa seu lugar no espaço.",
  processoEyebrow: "Como funciona",
  processoTitulo: "Processo de adoção",
  processoDescricao: "Entenda as etapas do processo de adoção antes de preencher o formulário.",
  processoPassos: [
    "Escolha um animal na lista e abra a página de detalhes.",
    "Clique em adotar e preencha o formulário com seus dados.",
    "Envie pelo WhatsApp e aguarde a análise da Patinhas Unidas.",
    "Se aprovado, assine o Termo de Adoção Responsável.",
  ],
  formTitulo: "Formulário de interesse em adoção",
  formDescricao:
    "Preencha seus dados para iniciar o processo. O preenchimento não significa aprovação automática.",
};

export const paginaDoacaoFallback = {
  ajudaEyebrow: "Doação",
  ajudaTitulo: "Como sua doação ajuda",
  ajudaDescricao:
    "Ração, remédios, castração e cuidados de saúde dependem de doações. Cada contribuição vira cuidado direto.",
  formasTitulo: "Como fazer uma doação",
  formasDescricao: "Você pode ajudar de duas formas principais.",
  formasDinheiroTitulo: "Doação em dinheiro",
  formasDinheiroDescricao:
    "Via Pix ou WhatsApp. Qualquer valor ajuda a manter alimentação, saúde e bem-estar.",
  formasRecursosTitulo: "Doação de recursos",
  formasRecursosDescricao:
    "Ração, medicamentos, coleiras, produtos de higiene e outros itens de cuidado. Chame no WhatsApp para combinar a entrega.",
  pixTitulo: "Doe via PIX",
  pixDescricao: "Escaneie o QR Code ou copie a chave abaixo.",
};
