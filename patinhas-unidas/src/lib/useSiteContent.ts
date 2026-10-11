import { useEffect, useState } from "react";
import { sanityClient } from "./sanity";
import {
  animais as animaisFallback,
  comoUtilizamos as comoUtilizamosFallback,
  contato as contatoFallback,
  objetivos as objetivosFallback,
  paginaAdocaoFallback,
  paginaDoacaoFallback,
  passosDoacao as passosDoacaoFallback,
  site as siteFallback,
  trabalhos as trabalhosFallback,
  type Animal,
} from "../data/content";

export interface HeroSlide {
  imagem?: {asset: {_ref: string; _type: string}; alt?: string};
  titulo?: string;
  descricao?: string;
  linkRota?: string;
  linkRotulo?: string;
}

export interface PaginaInicial {
  heroTituloA: string;
  heroTituloDestaque: string;
  heroTituloB: string;
  heroObservacao: string;
  heroCartaoTexto: string;
  heroCartaoLegenda: string;
  heroSlides: HeroSlide[];
  quemSomosEyebrow: string;
  quemSomosTitulo: string;
  quemSomosDescricao: string;
  quemSomosImagem?: {asset: {_ref: string; _type: string}; alt?: string};
  quemSomosCartoes: { titulo: string; descricao: string }[];
  objetivosEyebrow: string;
  objetivosTitulo: string;
  objetivosDescricao: string;
  trabalhosEyebrow: string;
  trabalhosTitulo: string;
  trabalhosDescricao: string;
  adocaoEyebrow: string;
  adocaoTitulo: string;
  adocaoDescricao: string;
  adocaoNota: string;
  doacaoEyebrow: string;
  doacaoTitulo: string;
  doacaoDescricao: string;
  doacaoPixRotulo: string;
  doacaoPixNota: string;
  transparenciaEyebrow: string;
  transparenciaTitulo: string;
  transparenciaDescricao: string;
  prestacaoTitulo: string;
  prestacaoDescricao: string;
  contatoEyebrow: string;
  contatoTitulo: string;
  contatoDescricao: string;
  rodapeResumo: string;
  rodapeDireitos: string;
}

export interface PaginaAdocao {
  listaEyebrow: string;
  listaTitulo: string;
  listaDescricao: string;
  porQueAdotarTitulo: string;
  porQueAdotarDescricao: string;
  processoEyebrow: string;
  processoTitulo: string;
  processoDescricao: string;
  processoPassos: string[];
  formTitulo: string;
  formDescricao: string;
}

export interface PaginaDoacao {
  ajudaEyebrow: string;
  ajudaTitulo: string;
  ajudaDescricao: string;
  formasTitulo: string;
  formasDescricao: string;
  formasDinheiroTitulo: string;
  formasDinheiroDescricao: string;
  formasRecursosTitulo: string;
  formasRecursosDescricao: string;
  pixTitulo: string;
  pixDescricao: string;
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

export interface SiteContent {
  site: typeof siteFallback;
  contato: ContatoResolved;
  objetivos: string[];
  trabalhos: { titulo: string; descricao: string }[];
  animais: Animal[];
  comoUtilizamos: { titulo: string; descricao: string }[];
  passosDoacao: string[];
  pagina: PaginaInicial;
  paginaAdocao: PaginaAdocao;
  paginaDoacao: PaginaDoacao;
  loading: boolean;
}

const paginaFallback: PaginaInicial = {
  heroTituloA: "Patinhas",
  heroTituloDestaque: "Unidas",
  heroTituloB: "PP",
  heroObservacao:
    "(Textos e números desta Etapa 1 são fictícios, para validar layout e experiência.)",
  heroCartaoTexto: "{n} animais no espaço aguardando um lar",
  heroCartaoLegenda: "Foto e número fictícios — substitua pelos registros reais.",
  heroSlides: [],
  quemSomosEyebrow: "Quem somos",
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
  objetivosEyebrow: "Nosso objetivo",
  objetivosTitulo: "Proteção, saúde e adoção responsável",
  objetivosDescricao: "Cinco frentes que guiam o trabalho da Patinhas Unidas.",
  trabalhosEyebrow: "Nossos trabalhos",
  trabalhosTitulo: "Como atuamos na prática",
  trabalhosDescricao: "Do resgate ao encaminhamento para adoção, entenda o passo a passo.",
  adocaoEyebrow: "Adoção",
  adocaoTitulo: "Animais disponíveis para adoção",
  adocaoDescricao:
    "Conheça os animais do nosso espaço. O contato inicial é pelo Instagram ou WhatsApp, com análise do interessado e Termo de Adoção Responsável.",
  adocaoNota:
    "Dados e fotos fictícios para validação do layout. Adoção para maiores de 18 anos, mediante análise.",
  doacaoEyebrow: "Doação",
  doacaoTitulo: "Sua ajuda mantém os cuidados",
  doacaoDescricao:
    "A captação de recursos é hoje um dos principais objetivos: ração, remédios, castração e cuidados de saúde dependem de doações.",
  doacaoPixRotulo: "Chave Pix (fictícia)",
  doacaoPixNota: "Substitua pela chave real antes de publicar.",
  transparenciaEyebrow: "Transparência",
  transparenciaTitulo: "Como utilizamos as doações",
  transparenciaDescricao:
    "Cada contribuição vira cuidado direto: alimentação, saúde e bem-estar dos animais.",
  prestacaoTitulo: "Prestação de contas",
  prestacaoDescricao:
    "(Fictício) Comprovantes e relatórios mensais publicados no Instagram da ONG.",
  contatoEyebrow: "Contato",
  contatoTitulo: "Fale com a Patinhas Unidas",
  contatoDescricao: "Hoje o principal canal é o Instagram. Chame também pelo WhatsApp ou email.",
  rodapeResumo: "Resgate, cuidado e adoção responsável. (textos fictícios para validação do layout)",
  rodapeDireitos: "Site institucional (Etapa 1, conteúdo fictício). Todos os direitos reservados.",
};

function whatsappLink(numero: string, texto: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

const QUERY = /* groq */ `{
  "site": *[_id == "site"][0]{ nome, tagline, descricao },
  "contato": *[_id == "contato"][0]{
    instagramUrl, instagramLabel, whatsappNumero, whatsappLabel,
    telefone, email, pixChave
  },
  "pagina": *[_id == "paginaInicial"][0]{
    heroTituloA, heroTituloDestaque, heroTituloB, heroObservacao,
    heroCartaoTexto, heroCartaoLegenda,
    heroSlides[]{ imagem, titulo, descricao, linkRota, linkRotulo },
    quemSomosEyebrow, quemSomosTitulo, quemSomosDescricao,
    quemSomosImagem,
    quemSomosCartoes[]{ "titulo": titulo, "descricao": descricao },
    objetivosEyebrow, objetivosTitulo, objetivosDescricao,
    trabalhosEyebrow, trabalhosTitulo, trabalhosDescricao,
    adocaoEyebrow, adocaoTitulo, adocaoDescricao, adocaoNota,
    doacaoEyebrow, doacaoTitulo, doacaoDescricao, doacaoPixRotulo, doacaoPixNota,
    transparenciaEyebrow, transparenciaTitulo, transparenciaDescricao,
    prestacaoTitulo, prestacaoDescricao,
    contatoEyebrow, contatoTitulo, contatoDescricao,
    rodapeResumo, rodapeDireitos
  },
  "objetivos": *[_type == "objetivo"] | order(ordem asc, _id asc){ "texto": texto },
  "trabalhos": *[_type == "trabalho"] | order(ordem asc, _id asc){ titulo, descricao },
  "animais": *[_type == "animal" && disponivel != false] | order(ordem asc, nome asc){
    nome, "slug": slug.current, codigo, tipo, idade, idadeValor, idadeUnidade,
    raca, dataRegistro, sexo, personalidade,
    condicaoFisica, saude, castrado, vermifugado, descricaoCurta, foto
  },
  "paginaAdocao": *[_id == "paginaAdocao"][0]{
    listaEyebrow, listaTitulo, listaDescricao,
    porQueAdotarTitulo, porQueAdotarDescricao,
    processoEyebrow, processoTitulo, processoDescricao, processoPassos,
    formTitulo, formDescricao
  },
  "paginaDoacao": *[_id == "paginaDoacao"][0]{
    ajudaEyebrow, ajudaTitulo, ajudaDescricao,
    formasTitulo, formasDescricao,
    formasDinheiroTitulo, formasDinheiroDescricao,
    formasRecursosTitulo, formasRecursosDescricao,
    pixTitulo, pixDescricao
  },
  "usos": *[_type == "usoDoacao"] | order(ordem asc, _id asc){ titulo, descricao },
  "passos": *[_type == "passoDoacao"] | order(ordem asc, _id asc){ "texto": texto }
}`;

interface CmsAnimal {
  nome: string;
  slug?: string;
  codigo?: string;
  tipo: Animal["tipo"];
  idade?: string;
  idadeValor?: number;
  idadeUnidade?: Animal["idadeUnidade"];
  raca?: string;
  dataRegistro?: string;
  sexo: Animal["sexo"];
  personalidade: string;
  condicaoFisica: string;
  saude: string;
  castrado?: boolean;
  vermifugado?: boolean;
  descricaoCurta: string;
  foto?: Animal["foto"];
}

export function whatsappAdocaoUrl(numero: string, nomeAnimal: string): string {
  return whatsappLink(numero, `Olá! Quero adotar o(a) ${nomeAnimal} 🐾`);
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

export function useSiteContent(): SiteContent {
  const [state, setState] = useState<Omit<SiteContent, "loading">>({
    site: siteFallback,
    contato: {...contatoFallback, whatsappNumero: "5511999990000"},
    objetivos: objetivosFallback,
    trabalhos: trabalhosFallback,
    animais: animaisFallback,
    comoUtilizamos: comoUtilizamosFallback,
    passosDoacao: passosDoacaoFallback,
    pagina: paginaFallback,
    paginaAdocao: paginaAdocaoFallback,
    paginaDoacao: paginaDoacaoFallback,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ativo = true;
    sanityClient
      .fetch(QUERY)
      .then((cms) => {
        if (!ativo || !cms) return;
        setState((prev) => {
          const contatoCms = cms.contato;
          const numero = contatoCms?.whatsappNumero ?? "5511999990000";
          const contato: ContatoResolved = contatoCms
            ? {
                instagramUrl: contatoCms.instagramUrl,
                instagramLabel: contatoCms.instagramLabel,
                whatsappNumero: numero,
                whatsappUrl: whatsappLink(
                  numero,
                  "Olá! Quero conhecer o trabalho da Patinhas Unidas."
                ),
                whatsappLabel: contatoCms.whatsappLabel,
                telefone: contatoCms.telefone ?? contatoCms.whatsappLabel,
                email: contatoCms.email ?? "",
                pixChave: contatoCms.pixChave,
              }
            : prev.contato;
          const animais: Animal[] =
            Array.isArray(cms.animais) && cms.animais.length > 0
              ? (cms.animais as CmsAnimal[]).map((a) => {
                  const idadeValor = typeof a.idadeValor === "number" ? a.idadeValor : 0;
                  const idadeUnidade = a.idadeUnidade ?? "anos";
                  return {
                    id: a.slug ?? a.nome.toLowerCase(),
                    codigo: a.codigo ?? "000000",
                    nome: a.nome,
                    tipo: a.tipo,
                    idade: a.idade ?? `${idadeValor} ${idadeUnidade}`,
                    idadeValor,
                    idadeUnidade,
                    raca: a.raca ?? "SRD",
                    dataRegistro: a.dataRegistro ?? "",
                    sexo: a.sexo,
                    personalidade: a.personalidade,
                    condicaoFisica: a.condicaoFisica,
                    saude: a.saude,
                    castrado: a.castrado ?? false,
                    vermifugado: a.vermifugado ?? false,
                    descricaoCurta: a.descricaoCurta,
                    foto: a.foto,
                  };
                })
              : prev.animais;
          return {
            site: cms.site ?? prev.site,
            contato,
            objetivos:
              Array.isArray(cms.objetivos) && cms.objetivos.length > 0
                ? cms.objetivos.map((o: { texto: string }) => o.texto)
                : prev.objetivos,
            trabalhos:
              Array.isArray(cms.trabalhos) && cms.trabalhos.length > 0
                ? cms.trabalhos
                : prev.trabalhos,
            animais,
            comoUtilizamos:
              Array.isArray(cms.usos) && cms.usos.length > 0 ? cms.usos : prev.comoUtilizamos,
            passosDoacao:
              Array.isArray(cms.passos) && cms.passos.length > 0
                ? cms.passos.map((p: { texto: string }) => p.texto)
                : prev.passosDoacao,
            pagina: cms.pagina
              ? {
                  ...paginaFallback,
                  ...Object.fromEntries(
                    Object.entries(cms.pagina).filter(([, v]) => v !== null && v !== undefined)
                  ),
                }
              : prev.pagina,
            paginaAdocao: cms.paginaAdocao
              ? {
                  ...paginaAdocaoFallback,
                  ...Object.fromEntries(
                    Object.entries(cms.paginaAdocao).filter(([, v]) => v !== null && v !== undefined)
                  ),
                }
              : prev.paginaAdocao,
            paginaDoacao: cms.paginaDoacao
              ? {
                  ...paginaDoacaoFallback,
                  ...Object.fromEntries(
                    Object.entries(cms.paginaDoacao).filter(([, v]) => v !== null && v !== undefined)
                  ),
                }
              : prev.paginaDoacao,
          };
        });
      })
      .catch(() => {
        // Sem CMS (offline, dataset vazio, CORS): mantém o conteúdo estático.
      })
      .finally(() => {
        if (ativo) setLoading(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  return { ...state, loading };
}
