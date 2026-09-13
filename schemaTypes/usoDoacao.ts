import {defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'

export const usoDoacao = defineType({
  name: 'usoDoacao',
  title: 'Uso da doação',
  type: 'document',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'titulo',
      title: 'Título',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'descricao',
      title: 'Descrição',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({name: 'ordem', title: 'Ordem', type: 'number', initialValue: 0})
  ]
})
