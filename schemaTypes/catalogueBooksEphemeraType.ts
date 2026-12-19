import {defineField, defineType} from 'sanity'
import {categories, categoryField, preview, sharedFields} from './catalogueFields'
import {privateNotesField} from './privateNotesField'

const category = categories.booksEphemera

export const catalogueBooksEphemeraType = defineType({
  name: category.type,
  title: category.title,
  type: 'document',
  fields: [
    categoryField(category),
    ...sharedFields,
    defineField({name: 'author', type: 'string'}),
    defineField({name: 'publisher', type: 'string'}),
    defineField({name: 'edition', type: 'string'}),
    privateNotesField,
  ],
  preview,
})
