import {defineField, defineType} from 'sanity'
import {HeartIcon} from '@sanity/icons/Heart'

export const paginaDoacao = defineType({
  name: 'paginaDoacao',
  title: 'Doação (página)',
  type: 'document',
  icon: HeartIcon,
  groups: [
    {name: 'ajuda', title: 'Como a doação ajuda'},
    {name: 'formas', title: 'Como doar'},
    {name: 'pix', title: 'PIX'}
  ],
  fields: [
    defineField({
      name: 'ajudaEyebrow',
      title: 'Ajuda — selo',
      group: 'ajuda',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'ajudaTitulo',
      title: 'Ajuda — título',
      group: 'ajuda',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'ajudaDescricao',
      title: 'Ajuda — descrição',
      group: 'ajuda',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'formasTitulo',
      title: 'Como doar — título',
      group: 'formas',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'formasDescricao',
      title: 'Como doar — descrição',
      group: 'formas',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'formasDinheiroTitulo',
      title: 'Doação em dinheiro — título',
      group: 'formas',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'formasDinheiroDescricao',
      title: 'Doação em dinheiro — descrição',
      group: 'formas',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'formasRecursosTitulo',
      title: 'Doação de recursos — título',
      group: 'formas',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'formasRecursosDescricao',
      title: 'Doação de recursos — descrição',
      group: 'formas',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'pixTitulo',
      title: 'PIX — título',
      group: 'pix',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'pixDescricao',
      title: 'PIX — descrição',
      group: 'pix',
      type: 'text'
    })
  ],
  preview: {
    prepare() {
      return {title: 'Doação (página)'}
    }
  }
})
