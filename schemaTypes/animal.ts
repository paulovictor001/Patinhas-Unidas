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
      name: 'codigo',
      title: 'Código único (6 dígitos)',
      description: 'Gerado automaticamente no cadastro. Não preencha manualmente.',
      type: 'string',
      readOnly: true,
      initialValue: () => String(Math.floor(100000 + Math.random() * 900000)),
      validation: (rule) =>
        rule.required().regex(/^\d{6}$/, {name: '6 dígitos numéricos'}).custom(async (value, context) => {
          if (!value) return true
          const {getClient} = context as unknown as {getClient: (opts: {apiVersion: string}) => {fetch: (q: string, p: Record<string, unknown>) => Promise<number>}}
          const docId = (context.document?._id ?? '').replace(/^drafts\./, '')
          const count = await getClient({apiVersion: '2026-02-01'}).fetch(
            'count(*[_type == "animal" && codigo == $codigo && !(_id in [$id, $draftId])])',
            {codigo: value, id: docId, draftId: `drafts.${docId}`}
          )
          return count === 0 ? true : 'Este código já está em uso por outro animal.'
        })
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
      name: 'idadeValor',
      title: 'Idade (número)',
      type: 'number',
      validation: (rule) => rule.required().min(0)
    }),
    defineField({
      name: 'idadeUnidade',
      title: 'Unidade da idade',
      type: 'string',
      options: {
        list: [
          {title: 'Anos', value: 'anos'},
          {title: 'Meses', value: 'meses'}
        ],
        layout: 'radio'
      },
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'raca',
      title: 'Raça',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'dataRegistro',
      title: 'Data de registro',
      type: 'date',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'idade',
      title: 'Idade (legado — não usar em novos cadastros)',
      description: 'Mantido para registros antigos. A idade atual usa número + unidade.',
      type: 'string'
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
    select: {title: 'nome', subtitle: 'codigo', media: 'foto'},
    prepare({title, subtitle, media}) {
      return {title: title, subtitle: subtitle ? `Código ${subtitle}` : '', media}
    }
  }
})
