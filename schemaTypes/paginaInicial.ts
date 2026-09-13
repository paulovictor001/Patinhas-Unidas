import {defineArrayMember, defineField, defineType} from 'sanity'
import {DocumentIcon} from '@sanity/icons/Document'

function secaoFields(prefix: string, titulo: string) {
  return [
    defineField({
      name: `${prefix}Eyebrow`,
      title: `${titulo} — selo`,
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: `${prefix}Titulo`,
      title: `${titulo} — título`,
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: `${prefix}Descricao`,
      title: `${titulo} — descrição`,
      type: 'text',
      validation: (rule) => rule.required()
    })
  ]
}

export const paginaInicial = defineType({
  name: 'paginaInicial',
  title: 'Conteúdo do site',
  type: 'document',
  icon: DocumentIcon,
  groups: [
    {name: 'hero', title: 'Hero'},
    {name: 'quemSomos', title: 'Quem somos'},
    {name: 'secoes', title: 'Cabeçalhos das seções'},
    {name: 'doacao', title: 'Doação'},
    {name: 'rodape', title: 'Rodapé'}
  ],
  fields: [
    defineField({
      name: 'heroTituloA',
      title: 'Hero — título (primeira parte)',
      group: 'hero',
      type: 'string',
      initialValue: 'Patinhas',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'heroTituloDestaque',
      title: 'Hero — título em destaque',
      group: 'hero',
      type: 'string',
      initialValue: 'Unidas',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'heroTituloB',
      title: 'Hero — título (parte final)',
      group: 'hero',
      type: 'string',
      initialValue: 'PP',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'heroObservacao',
      title: 'Hero — observação pequena',
      group: 'hero',
      type: 'string'
    }),
    defineField({
      name: 'heroCartaoTexto',
      title: 'Hero — texto do cartão',
      group: 'hero',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'heroCartaoLegenda',
      title: 'Hero — legenda do cartão',
      group: 'hero',
      type: 'string'
    }),
    ...secaoFields('quemSomos', 'Quem somos').map((f) => ({...f, group: 'quemSomos'})),
    defineField({
      name: 'quemSomosChamada',
      title: 'Quem somos — chamada do Instagram',
      group: 'quemSomos',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'quemSomosCartoes',
      title: 'Quem somos — cartões',
      group: 'quemSomos',
      type: 'array',
      validation: (rule) => rule.required().min(1).max(6),
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'titulo', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'descricao', type: 'text', validation: (r) => r.required()})
          ]
        })
      ]
    }),
    ...secaoFields('objetivos', 'Objetivos').map((f) => ({...f, group: 'secoes'})),
    ...secaoFields('trabalhos', 'Trabalhos').map((f) => ({...f, group: 'secoes'})),
    ...secaoFields('adocao', 'Adoção').map((f) => ({...f, group: 'secoes'})),
    defineField({
      name: 'adocaoNota',
      title: 'Adoção — nota de rodapé',
      group: 'secoes',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    ...secaoFields('doacao', 'Doação').map((f) => ({...f, group: 'doacao'})),
    defineField({
      name: 'doacaoPixRotulo',
      title: 'Doação — rótulo da chave Pix',
      group: 'doacao',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'doacaoPixNota',
      title: 'Doação — nota abaixo da chave',
      group: 'doacao',
      type: 'string'
    }),
    ...secaoFields('transparencia', 'Transparência').map((f) => ({...f, group: 'secoes'})),
    defineField({
      name: 'prestacaoTitulo',
      title: 'Prestação de contas — título',
      group: 'secoes',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'prestacaoDescricao',
      title: 'Prestação de contas — descrição',
      group: 'secoes',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    ...secaoFields('contato', 'Contato').map((f) => ({...f, group: 'secoes'})),
    defineField({
      name: 'rodapeResumo',
      title: 'Rodapé — resumo',
      group: 'rodape',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'rodapeDireitos',
      title: 'Rodapé — linha de direitos autorais',
      group: 'rodape',
      type: 'string',
      validation: (rule) => rule.required()
    })
  ],
  preview: {
    prepare() {
      return {title: 'Conteúdo do site'}
    }
  }
})
