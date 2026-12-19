import {defineArrayMember, defineField, defineType} from 'sanity'
import {featuredObjectsField} from './catalogueFields'
import {privateNotesField} from './privateNotesField'

export const makerType = defineType({
  name: 'maker',
  title: 'Makers',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'dateOfBirth', title: 'Date of birth', type: 'date'}),
    defineField({
      name: 'dateOfDeath',
      title: 'Date of death',
      type: 'date',
      validation: (rule) => rule.min(rule.valueOfField('dateOfBirth')),
    }),
    defineField({
      name: 'period',
      type: 'string',
      description: 'The period the maker was active, e.g. 1960s–1970s.',
    }),
    defineField({name: 'speciality', type: 'string'}),
    defineField({name: 'company', type: 'string'}),
    defineField({name: 'location', type: 'string'}),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 2,
      description: 'A short introduction for the maker card.',
    }),
    defineField({
      name: 'description',
      type: 'array',
      of: [defineArrayMember({type: 'block'})],
    }),
    defineField({
      name: 'image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({name: 'alt', title: 'Alternative text', type: 'string', validation: (rule) => rule.required()}),
        defineField({name: 'credit', type: 'string'}),
        defineField({name: 'sourceUrl', title: 'Image source URL', type: 'url'}),
      ],
    }),
    defineField({name: 'sourceUrl', title: 'Profile source URL', type: 'url'}),
    featuredObjectsField,
    defineField({
      name: 'pinToTop',
      title: 'Pin to top of Makers',
      type: 'boolean',
      initialValue: false,
    }),
    privateNotesField,
  ],
  preview: {select: {title: 'name', subtitle: 'speciality', media: 'image'}},
})
