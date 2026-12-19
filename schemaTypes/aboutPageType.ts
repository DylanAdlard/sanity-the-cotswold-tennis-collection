import {defineArrayMember, defineField, defineType} from 'sanity'

export const aboutPageType = defineType({
  name: 'aboutPage',
  title: 'About page',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'body',
      title: 'Main text',
      type: 'array',
      of: [defineArrayMember({type: 'block'})],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'heroImages',
      title: 'Hero photos',
      type: 'array',
      description: 'The first photo leads. Additional photos appear in the order shown here.',
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          validation: (rule) => rule.required().assetRequired(),
          fields: [
            defineField({name: 'alt', title: 'Alternative text', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'caption', type: 'string'}),
          ],
        }),
      ],
    }),
  ],
})
