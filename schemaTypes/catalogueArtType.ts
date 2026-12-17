import {defineField, defineType} from 'sanity'
import {categories, categoryField, preview, sharedFields} from './catalogueFields'

const category = categories.art

export const catalogueArtType = defineType({
  name: category.type,
  title: category.title,
  type: 'document',
  fields: [
    categoryField(category),
    ...sharedFields,
    defineField({name: 'subject', type: 'string'}),
  ],
  preview,
})
