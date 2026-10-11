// Sobe o conteúdo atual do site (Etapa 1) para o Sanity.
// Uso:
//   1. Crie um token em https://www.sanity.io/manage → jtzi0old → API → Tokens
//      (permissão Editor ou superior).
//   2. SANITY_TOKEN=seu-token npm run seed
// Documentos comuns usam ids `seed-*` só nesta carga inicial;
// o conteúdo criado pelo Studio usa ids gerados pelo Sanity.
import {createClient} from '@sanity/client'

const client = createClient({
  projectId: 'jtzi0old',
  dataset: 'patinhas-unidas',
  apiVersion: '2026-02-01',
  token: process.env.SANITY_TOKEN,
  useCdn: false
})

if (!process.env.SANITY_TOKEN) {
  console.error('Defina SANITY_TOKEN (SANITY_TOKEN=xxx npm run seed)')
  process.exit(1)
}

const memas = [
  {
    _id: 'site',
    _type: 'site',
    nome: 'Patinhas Unidas PP',
    tagline: 'Resgate, cuidado e adoção responsável',
    descricao:
      'Somos um grupo de protetores de animais. Resgatamos, cuidamos e encaminhamos cães e gatos para lares responsáveis — e precisamos da sua ajuda para continuar.'
  },
  {
    _id: 'contato',
    _type: 'contato',
    instagramUrl: 'https://www.instagram.com/patinhasunidaspp/',
    instagramLabel: '@patinhasunidaspp',
    whatsappNumero: '5511999990000',
    whatsappLabel: '(11) 99999-0000',
    telefone: '(11) 99999-0000',
    email: 'contato@patinhasunidas.exemplo.org',
    pixChave: 'doe@patinhasunidas.exemplo.org'
  },
  {
    _id: 'paginaInicial',
    _type: 'paginaInicial',
    heroTituloA: 'Patinhas',
    heroTituloDestaque: 'Unidas',
    heroTituloB: 'PP',
    heroObservacao: '',
    heroCartaoTexto: '{n} animais no espaço aguardando um lar',
    heroCartaoLegenda: '',
    quemSomosEyebrow: 'Quem somos',
    quemSomosTitulo: 'Um pequeno grupo com um grande propósito',
    quemSomosDescricao:
      'A Patinhas Unidas é formada por protetores que resgatam, cuidam e encaminham animais para adoção responsável.',
    quemSomosCartoes: [
      {
        _key: 'o-que-fazemos',
        titulo: 'O que fazemos',
        descricao:
          'Mantemos um espaço com animais, com alimentação, banho e cuidados gerais, além de atender pedidos de ajuda e denúncias recebidos pelo Instagram.'
      },
      {
        _key: 'quem-envolvido',
        titulo: 'Quem está envolvido',
        descricao:
          'Protetores voluntários responsáveis por receber solicitações, analisar interessados em adoção, realizar atendimentos e buscar recursos para os cuidados.'
      },
      {
        _key: 'por-que-importa',
        titulo: 'Por que importa',
        descricao:
          'Cada adoção libera espaço e recursos para ajudar o próximo animal. Hoje o foco é adotar os animais do espaço e levantar doações para castração, remédios e ração.'
      }
    ],
    objetivosEyebrow: 'Nosso objetivo',
    objetivosTitulo: 'Proteção, saúde e adoção responsável',
    objetivosDescricao: 'Cinco frentes que guiam o trabalho da Patinhas Unidas.',
    trabalhosEyebrow: 'Nossos trabalhos',
    trabalhosTitulo: 'Como atuamos na prática',
    trabalhosDescricao: 'Do resgate ao encaminhamento para adoção, entenda o passo a passo.',
    adocaoEyebrow: 'Adoção',
    adocaoTitulo: 'Animais disponíveis para adoção',
    adocaoDescricao:
      'Conheça os animais do nosso espaço. O contato inicial é pelo Instagram ou WhatsApp, com análise do interessado e Termo de Adoção Responsável.',
    adocaoNota: 'Adoção para maiores de 18 anos, mediante análise do interessado e assinatura do Termo de Adoção Responsável.',
    doacaoEyebrow: 'Doação',
    doacaoTitulo: 'Sua ajuda mantém os cuidados',
    doacaoDescricao:
      'A captação de recursos é hoje um dos principais objetivos: ração, remédios, castração e cuidados de saúde dependem de doações.',
    doacaoPixRotulo: 'Chave Pix',
    doacaoPixNota: 'Envie o comprovante pelo Instagram ou WhatsApp para agradecermos.',
    transparenciaEyebrow: 'Transparência',
    transparenciaTitulo: 'Como utilizamos as doações',
    transparenciaDescricao:
      'Cada contribuição vira cuidado direto: alimentação, saúde e bem-estar dos animais.',
    prestacaoTitulo: 'Prestação de contas',
    prestacaoDescricao: 'Comprovantes e relatórios mensais publicados no Instagram da ONG.',
    contatoEyebrow: 'Contato',
    contatoTitulo: 'Fale com a Patinhas Unidas',
    contatoDescricao: 'Hoje o principal canal é o Instagram. Chame também pelo WhatsApp ou email.',
    rodapeResumo: 'Resgate, cuidado e adoção responsável.',
    rodapeDireitos: 'Todos os direitos reservados.'
  },
  {
    _id: 'paginaAdocao',
    _type: 'paginaAdocao',
    listaEyebrow: 'Adoção',
    listaTitulo: 'Animais disponíveis para adoção',
    listaDescricao:
      'Conheça os animais do nosso espaço. Use os filtros para encontrar seu novo companheiro.',
    porQueAdotarTitulo: 'Por que adotar?',
    porQueAdotarDescricao:
      'Adotar salva duas vidas: a do animal que ganha um lar e a do próximo que ocupa seu lugar no espaço. Animais adotados passam por análise do interessado e Termo de Adoção Responsável.',
    processoEyebrow: 'Como funciona',
    processoTitulo: 'Processo de adoção',
    processoDescricao:
      'Entenda as etapas do processo de adoção antes de preencher o formulário.',
    processoPassos: [
      'Escolha um animal na lista e abra a página de detalhes.',
      'Clique em adotar e preencha o formulário com seus dados.',
      'Envie pelo WhatsApp e aguarde a análise da Patinhas Unidas.',
      'Se aprovado, assine o Termo de Adoção Responsável.'
    ],
    formTitulo: 'Formulário de interesse em adoção',
    formDescricao:
      'Preencha seus dados para iniciar o processo. O preenchimento não significa aprovação automática.'
  },
  {
    _id: 'paginaDoacao',
    _type: 'paginaDoacao',
    ajudaEyebrow: 'Doação',
    ajudaTitulo: 'Como sua doação ajuda',
    ajudaDescricao:
      'Ração, remédios, castração e cuidados de saúde dependem de doações. Cada contribuição vira cuidado direto.',
    formasTitulo: 'Como fazer uma doação',
    formasDescricao: 'Você pode ajudar de duas formas principais.',
    formasDinheiroTitulo: 'Doação em dinheiro',
    formasDinheiroDescricao:
      'Via Pix ou WhatsApp. Qualquer valor ajuda a manter alimentação, saúde e bem-estar.',
    formasRecursosTitulo: 'Doação de recursos',
    formasRecursosDescricao:
      'Ração, medicamentos, coleiras, produtos de higiene e outros itens de cuidado. Chame no WhatsApp para combinar a entrega.',
    pixTitulo: 'Doe via PIX',
    pixDescricao: 'Escaneie o QR Code ou copie a chave abaixo.'
  }
]

const objetivos = [
  'Proteção dos animais',
  'Atendimento a animais em situação de necessidade',
  'Adoção responsável',
  'Cuidados com a saúde dos animais',
  'Captação de recursos para manutenção dos cuidados'
]

const trabalhos = [
  {
    titulo: 'Resgate de animais',
    descricao: 'Deslocamento até o local para prestar assistência básica ao animal em risco.'
  },
  {
    titulo: 'Pedidos de ajuda',
    descricao: 'Recebimento e triagem de pedidos da comunidade com foto, endereço e contato.'
  },
  {
    titulo: 'Denúncias',
    descricao: 'Verificação de denúncias sobre condições dos animais, com visita ao local.'
  },
  {
    titulo: 'Cuidados diários',
    descricao: 'Alimentação, banho, higiene e acompanhamento da saúde.'
  },
  {
    titulo: 'Encaminhamento para adoção',
    descricao: 'Análise do interessado e assinatura do Termo de Adoção Responsável.'
  },
  {
    titulo: 'Busca por recursos',
    descricao: 'Campanhas de doação para custear ração, remédios e castrações.'
  }
]

const animais = [
  {
    slug: 'mel',
    codigo: '100001',
    nome: 'Mel',
    tipo: 'cachorro',
    idadeValor: 2,
    idadeUnidade: 'anos',
    idade: '2 anos',
    raca: 'SRD',
    dataRegistro: '2025-01-10',
    sexo: 'fêmea',
    personalidade: 'Dócil e companheira',
    condicaoFisica: 'Porte médio, saudável',
    saude: 'Vacinada',
    castrado: true,
    vermifugado: true,
    descricaoCurta: 'Resgatada filhote, adora passear e se dá bem com crianças.'
  },
  {
    slug: 'thor',
    codigo: '100002',
    nome: 'Thor',
    tipo: 'cachorro',
    idadeValor: 1,
    idadeUnidade: 'anos',
    idade: '1 ano',
    raca: 'SRD',
    dataRegistro: '2025-02-15',
    sexo: 'macho',
    personalidade: 'Brincalhão e cheio de energia',
    condicaoFisica: 'Porte grande, saudável',
    saude: 'Vacinado',
    castrado: false,
    vermifugado: true,
    descricaoCurta: 'Precisa de espaço e rotina de passeios. Ideal para família ativa.'
  },
  {
    slug: 'mia',
    codigo: '100003',
    nome: 'Mia',
    tipo: 'gato',
    idadeValor: 8,
    idadeUnidade: 'meses',
    idade: '8 meses',
    raca: 'SRD',
    dataRegistro: '2025-03-20',
    sexo: 'fêmea',
    personalidade: 'Carinhosa e tranquila',
    condicaoFisica: 'Pequeno porte, saudável',
    saude: 'Sem doenças conhecidas',
    castrado: true,
    vermifugado: true,
    descricaoCurta: 'Acostumada com ambiente interno, usa caixinha de areia.'
  },
  {
    slug: 'simba',
    codigo: '100004',
    nome: 'Simba',
    tipo: 'gato',
    idadeValor: 3,
    idadeUnidade: 'anos',
    idade: '3 anos',
    raca: 'SRD',
    dataRegistro: '2025-04-05',
    sexo: 'macho',
    personalidade: 'Calmo e independente',
    condicaoFisica: 'Porte médio, saudável',
    saude: 'FIV/FELV negativo',
    castrado: true,
    vermifugado: true,
    descricaoCurta: 'Companhia calma para apartamento. Gosta de janelas e sonecas.'
  }
]

const usos = [
  {titulo: 'Alimentação', descricao: 'Ração e alimentação diária dos animais.'},
  {titulo: 'Medicamentos', descricao: 'Tratamentos, vacinas e emergências.'},
  {titulo: 'Castração', descricao: 'Cirurgias para controle populacional e saúde.'},
  {titulo: 'Vermifugação', descricao: 'Protocolos preventivos regulares.'},
  {titulo: 'Saúde', descricao: 'Consultas veterinárias e exames.'},
  {titulo: 'Coleiras e acessórios', descricao: 'Coleiras, guias e itens de manejo.'},
  {titulo: 'Higiene e limpeza', descricao: 'Banhos, areia, produtos de limpeza.'}
]

const passos = [
  'Escolha o valor que puder contribuir — qualquer ajuda importa.',
  'Doe via Pix usando a chave abaixo ou chame no WhatsApp.',
  'Envie o comprovante pelo Instagram ou WhatsApp para agradecermos.'
]

for (const doc of memas) {
  await client.createOrReplace(doc)
  console.log('ok singleton', doc._id)
}

for (const [i, texto] of objetivos.entries()) {
  await client.createIfNotExists({_id: `seed-objetivo-${i}`, _type: 'objetivo', texto, ordem: i})
}
console.log('ok objetivos')

for (const [i, t] of trabalhos.entries()) {
  await client.createIfNotExists({_id: `seed-trabalho-${i}`, _type: 'trabalho', ...t, ordem: i})
}
console.log('ok trabalhos')

for (const [i, a] of animais.entries()) {
  await client.createIfNotExists({
    _id: `seed-animal-${a.slug}`,
    _type: 'animal',
    ...a,
    slug: {_type: 'slug', current: a.slug},
    disponivel: true,
    ordem: i
  })
}
console.log('ok animais')

for (const [i, u] of usos.entries()) {
  await client.createIfNotExists({_id: `seed-uso-${i}`, _type: 'usoDoacao', ...u, ordem: i})
}
console.log('ok usos')

for (const [i, texto] of passos.entries()) {
  await client.createIfNotExists({_id: `seed-passo-${i}`, _type: 'passoDoacao', texto, ordem: i})
}
console.log('ok passos')
console.log('Seed concluído.')
