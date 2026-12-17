import {defineField, defineType} from 'sanity'
import {categories, categoryField, preview, sharedFields} from './catalogueFields'

const category = categories.ballsCourt

export const catalogueBallsCourtType = defineType({
  name: category.type,
  title: category.title,
  type: 'document',
  fields: [
    categoryField(category),
    ...sharedFields,
    defineField({name: 'equipmentType', title: 'Equipment type', type: 'string'}),
  ],
  preview,
})
