import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Patinhas Unidas',

  projectId: 'jtzi0old',
  dataset: 'patinhas-unidas',

  plugins: [structureTool(), visionTool()],

  schema: {
    types: schemaTypes,
  },
})
