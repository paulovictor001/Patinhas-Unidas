import {defineField, defineType} from 'sanity'
import {LinkIcon} from '@sanity/icons/Link'

export const contato = defineType({
  name: 'contato',
  title: 'Contato',
  type: 'document',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'instagramUrl',
      title: 'URL do Instagram',
      type: 'url',
      validation: (rule) =>
        rule.required().uri({scheme: ['http', 'https']})
    }),
    defineField({
      name: 'instagramLabel',
      title: 'Rótulo do Instagram',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'whatsappNumero',
      title: 'Número do WhatsApp (só dígitos, com DDI+DDD)',
      description: 'Ex.: 5511999990000. Usado para montar os links de WhatsApp.',
      type: 'string',
      validation: (rule) =>
        rule.required().custom((value) => {
          if (!value) return true
          return /^\d{10,15}$/.test(value) || 'Use só dígitos, ex.: 5511999990000'
        })
    }),
    defineField({
      name: 'whatsappLabel',
      title: 'Rótulo do WhatsApp/telefone',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'telefone',
      title: 'Telefone (texto exibido)',
      type: 'string'
    }),
    defineField({
      name: 'email',
      title: 'E-mail',
      type: 'string',
      validation: (rule) => rule.email()
    }),
    defineField({
      name: 'pixChave',
      title: 'Chave Pix',
      type: 'string',
      validation: (rule) => rule.required()
    })
  ],
  preview: {
    prepare() {
      return {title: 'Contato'}
    }
  }
})
