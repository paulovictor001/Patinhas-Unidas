import {defineField, defineType} from 'sanity'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'

export const passoDoacao = defineType({
  name: 'passoDoacao',
  title: 'Passo de doação',
  type: 'document',
  icon: HelpCircleIcon,
  fields: [
    defineField({
      name: 'texto',
      title: 'Texto',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({name: 'ordem', title: 'Ordem', type: 'number', initialValue: 0})
  ],
  preview: {
    select: {title: 'texto'},
    prepare({title}) {
      return {title}
    }
  }
})
