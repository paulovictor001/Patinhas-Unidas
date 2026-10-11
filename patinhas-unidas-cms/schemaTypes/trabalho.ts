import {defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'

export const trabalho = defineType({
  name: 'trabalho',
  title: 'Trabalho',
  type: 'document',
  icon: DocumentTextIcon,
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
