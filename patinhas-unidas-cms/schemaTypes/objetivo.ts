import {defineField, defineType} from 'sanity'
import {TagIcon} from '@sanity/icons/Tag'

export const objetivo = defineType({
  name: 'objetivo',
  title: 'Objetivo',
  type: 'document',
  icon: TagIcon,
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
