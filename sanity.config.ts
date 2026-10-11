import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {ptBRLocale} from '@sanity/locale-pt-br'
import {MinimalNavbar} from './components/MinimalNavbar'
import {OnlyStructureToolMenu} from './components/OnlyStructureToolMenu'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

export default defineConfig({
  name: 'default',
  title: 'Patinhas Unidas',

  projectId: 'jtzi0old',
  dataset: 'patinhas-unidas',

  plugins: [structureTool({structure, title: 'Conteúdo'}), ptBRLocale()],

  tasks: {
    enabled: false
  },

  releases: {
    enabled: false
  },
  scheduledDrafts: {
    enabled: false
  },

  studio: {
    components: {
      navbar: MinimalNavbar,
      toolMenu: OnlyStructureToolMenu
    }
  },

  schema: {
    types: schemaTypes,
  },
})
