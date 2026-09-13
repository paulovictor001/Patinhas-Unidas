import {defineField, defineType} from 'sanity'
import {HeartIcon} from '@sanity/icons/Heart'

export const animal = defineType({
  name: 'animal',
  title: 'Animal',
  type: 'document',
  icon: HeartIcon,
  fields: [
    defineField({
      name: 'nome',
      title: 'Nome',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'slug',
      title: 'Identificador (URL)',
      type: 'slug',
      options: {source: 'nome', maxLength: 60},
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'tipo',
      title: 'Tipo',
      type: 'string',
      options: {
        list: [
          {title: 'Cachorro', value: 'cachorro'},
          {title: 'Gato', value: 'gato'}
        ],
        layout: 'radio'
      },
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'idade',
      title: 'Idade',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'sexo',
      title: 'Sexo',
      type: 'string',
      options: {
        list: [
          {title: 'Macho', value: 'macho'},
          {title: 'Fêmea', value: 'fêmea'}
        ],
        layout: 'radio'
      },
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'personalidade',
      title: 'Personalidade',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'condicaoFisica',
      title: 'Condição física',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'saude',
      title: 'Saúde',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'castrado',
      title: 'Castrado',
      type: 'boolean',
      initialValue: false
    }),
    defineField({
      name: 'vermifugado',
      title: 'Vermifugado',
      type: 'boolean',
      initialValue: false
    }),
    defineField({
      name: 'descricaoCurta',
      title: 'Descrição curta',
      type: 'text',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'foto',
      title: 'Foto',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Texto alternativo', type: 'string'})]
    }),
    defineField({
      name: 'disponivel',
      title: 'Disponível para adoção',
      type: 'boolean',
      initialValue: true
    }),
    defineField({
      name: 'ordem',
      title: 'Ordem',
      type: 'number',
      initialValue: 0
    })
  ],
  preview: {
    select: {title: 'nome', subtitle: 'tipo', media: 'foto'},
    prepare({title, subtitle, media}) {
      return {title, subtitle, media}
    }
  }
})
