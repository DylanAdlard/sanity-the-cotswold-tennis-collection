import {defineType} from 'sanity'
import {categories, categoryField, preview, sharedFields} from './catalogueFields'
import {privateNotesField} from './privateNotesField'

const category = categories.objects

export const catalogueObjectType = defineType({
  name: category.type,
  title: category.title,
  type: 'document',
  fields: [
    categoryField(category),
    ...sharedFields,
    privateNotesField,
  ],
  preview,
})
