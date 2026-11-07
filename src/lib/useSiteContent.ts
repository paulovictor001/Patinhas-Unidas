import {
  animais,
  comoUtilizamos,
  contato,
  objetivos,
  paginaAdocao,
  paginaDenuncias,
  paginaDoacao,
  paginaInicial,
  passosDoacao,
  site,
  trabalhos,
  type SiteContent,
} from "../data/content";

function whatsappLink(numero: string, texto: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

export interface DadosAdocao {
  nomeCompleto: string;
  apelido: string;
  rgCpf: string;
  endereco: string;
  referencia: string;
  telefone: string;
}

export function whatsappAdocaoFormUrl(
  numero: string,
  nomeAnimal: string,
  codigoAnimal: string,
  dados: DadosAdocao
): string {
  const texto = [
    `Olá! Quero adotar o(a) ${nomeAnimal} 🐾`,
    `Código do animal: ${codigoAnimal}`,
    "---",
    `Nome completo: ${dados.nomeCompleto}`,
    `Apelido: ${dados.apelido}`,
    `RG/CPF: ${dados.rgCpf}`,
    `Endereço completo: ${dados.endereco}`,
    `Referência do endereço: ${dados.referencia}`,
    `Telefone: ${dados.telefone}`,
  ].join("\n");
  return whatsappLink(numero, texto);
}

export interface DadosVoluntariado {
  nome: string;
  telefone: string;
  email: string;
  areaInteresse: string;
  disponibilidade: string;
  mensagem: string;
}

/** Link de apoio para quem precisa de orientação antes de denunciar. */
export function whatsappDenunciaUrl(numero: string, mensagem: string): string {
  return whatsappLink(numero, mensagem);
}

export function whatsappVoluntariadoUrl(numero: string, dados: DadosVoluntariado): string {
  const texto = [
    "Olá! Quero ser voluntário(a) da Patinhas Unidas 🐾",
    "---",
    `Nome: ${dados.nome}`,
    `Telefone/WhatsApp: ${dados.telefone}`,
    `E-mail: ${dados.email}`,
    `Área de interesse: ${dados.areaInteresse}`,
    `Disponibilidade: ${dados.disponibilidade}`,
    `Mensagem: ${dados.mensagem}`,
  ].join("\n");
  return whatsappLink(numero, texto);
}

/** Conteúdo estático do site — fonte única: `src/data/content.ts` (sem CMS). */
export function useSiteContent(): SiteContent {
  return {
    site,
    contato,
    objetivos,
    trabalhos,
    animais,
    comoUtilizamos,
    passosDoacao,
    pagina: paginaInicial,
    paginaAdocao,
    paginaDoacao,
    paginaDenuncias,
  };
}
