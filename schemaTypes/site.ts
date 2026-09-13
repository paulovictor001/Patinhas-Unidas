import {defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons/Cog'

export const site = defineType({
  name: 'site',
  title: 'Site',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({
      name: 'nome',
      title: 'Nome do site',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline (selo do Hero)',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'descricao',
      title: 'Descrição (Hero)',
      type: 'text',
      validation: (rule) => rule.required()
    })
  ],
  preview: {
    prepare() {
      return {title: 'Site'}
    }
  }
})
