import {defineField, defineType} from 'sanity'
import {categories, categoryField, preview, sharedFields} from './catalogueFields'
import {privateNotesField} from './privateNotesField'

export const racketDetails = defineField({
  name: 'racketDetails',
  type: 'object',
  title: 'Racket details',
  description: 'Complete these fields for rackets; leave blank for other objects.',
  hidden: ({document}) => document?.category !== 'rackets',
  fields: [
    defineField({
      name: 'racketType',
      type: 'string',
      title: 'Racket type',
      options: {list: [
        {title: 'Lawn tennis', value: 'lawn-tennis'},
        {title: 'Real tennis', value: 'real-tennis'},
        {title: 'Badminton', value: 'badminton'},
        {title: 'Squash', value: 'squash'},
        {title: 'Racquets / fives', value: 'racquets-fives'},
        {title: 'Table tennis', value: 'table-tennis'},
        {title: 'Other', value: 'other'},
      ]},
    }),
    defineField({
      name: 'stringType',
      type: 'string',
      title: 'String type',
      description: 'e.g. natural gut, synthetic, or unstrung; record observed detail rather than assuming.',
      options: {list: [
        {title: 'Natural gut', value: 'natural-gut'},
        {title: 'Synthetic', value: 'synthetic'},
        {title: 'Unstrung', value: 'unstrung'},
        {title: 'Unknown / not recorded', value: 'unknown'},
        {title: 'Other', value: 'other'},
      ]},
    }),
    defineField({name: 'stringingNotes', type: 'string', title: 'Stringing notes', description: 'Pattern, condition, tension, or other string details.'}),
    defineField({name: 'model', type: 'string', title: 'Model / range'}),
    defineField({name: 'grip', type: 'string', title: 'Grip / handle details'}),
    defineField({name: 'patentDetails', type: 'string', title: 'Patent / inscription details'}),
  ],
})

const category = categories.rackets

export const catalogueRacketType = defineType({
  name: category.type,
  title: category.title,
  type: 'document',
  fields: [
    categoryField(category),
    ...sharedFields,
    racketDetails,
    privateNotesField,
  ],
  preview,
})
