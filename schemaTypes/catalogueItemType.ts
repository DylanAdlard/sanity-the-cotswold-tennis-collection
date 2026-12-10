import {defineField, defineType} from 'sanity'

/**
 * Draft catalogue model, based on the supplied Sport Antiques examples.
 * Keep category-specific attributes optional so one document type can cover
 * rackets, artworks, balls, equipment and figures without empty fields.
 */
export const catalogueItemType = defineType({
  name: 'catalogueItem',
  title: 'Catalogue item',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      type: 'string',
      options: {
        list: [
          {title: 'Rackets', value: 'rackets'},
          {title: 'Balls & court', value: 'balls-court'},
          {title: 'Art & paintings', value: 'art'},
          {title: 'Books & ephemera', value: 'books-ephemera'},
          {title: 'Objects & curiosities', value: 'objects-curiosities'},
        ],
        layout: 'dropdown',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'subtitle',
      type: 'string',
      description: 'Short identifying line shown alongside the title when useful.',
    }),
    defineField({
      name: 'images',
      type: 'array',
      of: [{type: 'image', options: {hotspot: true}, fields: [
        {name: 'caption', type: 'string', title: 'Caption'},
        {name: 'alt', type: 'string', title: 'Alternative text'},
      ]}],
      validation: (rule) => rule.min(1).warning('Add at least one image for catalogue display.'),
    }),
    defineField({
      name: 'description',
      type: 'array',
      of: [{type: 'block'}],
      description: 'Object story, construction, inscriptions, provenance, and notable details.',
    }),
    defineField({
      name: 'datePeriod',
      type: 'string',
      description: 'e.g. Victorian, 1900–1949, or late 19th to early 20th century.',
    }),
    defineField({name: 'date', type: 'string', description: 'Date as described, e.g. c. 1930.'}),
    defineField({name: 'maker', type: 'string'}),
    defineField({name: 'mediumMaterials', type: 'string', title: 'Medium / materials'}),
    defineField({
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
    }),
    defineField({name: 'country', type: 'string'}),
    defineField({name: 'condition', type: 'text', rows: 3}),
    defineField({
      name: 'dimensions',
      type: 'object',
      fields: [
        defineField({name: 'height', type: 'string', description: 'Include units, e.g. 69 cm / 27 in.'}),
        defineField({name: 'width', type: 'string'}),
        defineField({name: 'depth', type: 'string'}),
        defineField({name: 'notes', type: 'string', description: 'Dimension caveats or other measurements.'}),
      ],
    }),
    defineField({
      name: 'displayStatus',
      title: 'Website status',
      type: 'string',
      initialValue: 'draft',
      options: {list: [
        {title: 'Draft', value: 'draft'},
        {title: 'Published', value: 'published'},
        {title: 'Archive', value: 'archive'},
      ], layout: 'radio'},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'featured', type: 'boolean', initialValue: false}),
    defineField({name: 'sortDate', type: 'date', title: 'Collection date', description: 'Optional date for ordering recently added items.'}),
    defineField({name: 'sourceUrl', type: 'url', title: 'Reference URL', description: 'Optional source or related listing for internal reference.'}),
  ],
  preview: {
    select: {title: 'title', subtitle: 'category', media: 'images.0'},
    prepare({title, subtitle, media}) {
      return {title, subtitle, media}
    },
  },
})
