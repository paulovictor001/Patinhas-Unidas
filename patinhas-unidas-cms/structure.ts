import type {StructureResolver} from 'sanity/structure'
import {CogIcon} from '@sanity/icons/Cog'
import {DocumentIcon} from '@sanity/icons/Document'
import {LinkIcon} from '@sanity/icons/Link'

const SINGLETONS = ['paginaInicial', 'paginaAdocao', 'paginaDoacao', 'site', 'contato']
const EXPLICIT_LISTS = ['animal', 'objetivo', 'trabalho', 'usoDoacao', 'passoDoacao']

function singleton(
  S: Parameters<StructureResolver>[0],
  typeName: string,
  title: string,
  icon?: React.ComponentType
) {
  return S.listItem()
    .title(title)
    .icon(icon)
    .child(S.document().schemaType(typeName).documentId(typeName).title(title))
}

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Conteúdo')
    .items([
      singleton(S, 'paginaInicial', 'Página inicial', DocumentIcon),
      singleton(S, 'paginaAdocao', 'Adoção (página)', DocumentIcon),
      singleton(S, 'paginaDoacao', 'Doação (página)', DocumentIcon),
      singleton(S, 'site', 'Site', CogIcon),
      singleton(S, 'contato', 'Contato', LinkIcon),
      S.divider(),
      S.documentTypeListItem('animal').title('Animais'),
      S.divider(),
      S.documentTypeListItem('objetivo').title('Objetivos'),
      S.documentTypeListItem('trabalho').title('Trabalhos'),
      S.documentTypeListItem('usoDoacao').title('Uso das doações'),
      S.documentTypeListItem('passoDoacao').title('Passos de doação'),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (item) => ![...SINGLETONS, ...EXPLICIT_LISTS].includes(item.getId() as string)
      )
    ])
