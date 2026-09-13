// Etapa 2: o conteúdo vem do Sanity (useSiteContent) com estes valores como
// fallback (CMS vazio/offline). `navItems` é a exceção: a navbar NÃO é
// gerenciada pelo CMS e permanece estática aqui.
// Contato/WhatsApp/Pix seguem placeholders — validar os reais com a ONG.

export interface Animal {
  id: string;
  nome: string;
  tipo: "cachorro" | "gato";
  idade: string;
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
  { href: "#inicio", label: "Início" },
  { href: "#quem-somos", label: "Quem Somos" },
  { href: "#objetivos", label: "Objetivos" },
  { href: "#trabalhos", label: "Trabalhos" },
  { href: "#adocao", label: "Adoção" },
  { href: "#doacao", label: "Doação" },
  { href: "#transparencia", label: "Transparência" },
  { href: "#contato", label: "Contato" },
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
    nome: "Mel",
    tipo: "cachorro",
    idade: "2 anos",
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
    nome: "Thor",
    tipo: "cachorro",
    idade: "1 ano",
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
    nome: "Mia",
    tipo: "gato",
    idade: "8 meses",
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
    nome: "Simba",
    tipo: "gato",
    idade: "3 anos",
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
