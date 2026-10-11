import {defineArrayMember, defineField, defineType} from 'sanity'
import {HeartIcon} from '@sanity/icons/Heart'

export const paginaAdocao = defineType({
  name: 'paginaAdocao',
  title: 'Adoção (página)',
  type: 'document',
  icon: HeartIcon,
  groups: [
    {name: 'lista', title: 'Lista de animais'},
    {name: 'processo', title: 'Processo de adoção'},
    {name: 'formulario', title: 'Formulário'}
  ],
  fields: [
    defineField({
      name: 'listaEyebrow',
      title: 'Lista — selo',
      group: 'lista',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'listaTitulo',
      title: 'Lista — título',
      group: 'lista',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'listaDescricao',
      title: 'Lista — descrição',
      group: 'lista',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'porQueAdotarTitulo',
      title: 'Por que adotar — título',
      group: 'lista',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'porQueAdotarDescricao',
      title: 'Por que adotar — descrição',
      group: 'lista',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'processoEyebrow',
      title: 'Processo — selo',
      group: 'processo',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'processoTitulo',
      title: 'Processo — título',
      group: 'processo',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'processoDescricao',
      title: 'Processo — descrição',
      group: 'processo',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'processoPassos',
      title: 'Processo — passos',
      group: 'processo',
      type: 'array',
      validation: (rule) => rule.required().min(1),
      of: [defineArrayMember({type: 'string'})]
    }),
    defineField({
      name: 'formTitulo',
      title: 'Formulário — título',
      group: 'formulario',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'formDescricao',
      title: 'Formulário — descrição',
      group: 'formulario',
      type: 'text',
      validation: (rule) => rule.required()
    })
  ],
  preview: {
    prepare() {
      return {title: 'Adoção (página)'}
    }
  }
})
