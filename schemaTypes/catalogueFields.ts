import {defineField} from 'sanity'

export const categories = {
  rackets: {title: 'Rackets', value: 'rackets', type: 'catalogueRacket'},
  ballsCourt: {title: 'Balls & court', value: 'balls-court', type: 'catalogueBallsCourt'},
  art: {title: 'Art & paintings', value: 'art', type: 'catalogueArt'},
  booksEphemera: {title: 'Books & ephemera', value: 'books-ephemera', type: 'catalogueBooksEphemera'},
  objects: {title: 'Objects & curiosities', value: 'objects-curiosities', type: 'catalogueObject'},
} as const

const catalogueTypes = Object.values(categories).map(({type}) => type)

export const sharedFields = [
  defineField({
    name: 'title',
    type: 'string',
    validation: (rule) => rule.required(),
  }),
  defineField({
    name: 'slug',
    type: 'slug',
    options: {
      source: 'title',
      isUnique: (slug, {document, getClient}) => {
        const id = document?._id.replace(/^(drafts\.|versions\.[^.]+\.)/, '')
        return getClient({apiVersion: '2026-05-15'}).fetch<boolean>(
          '!defined(*[_type in $types && slug.current == $slug && !(_id in path($versionIds)) && !(_id in $ids)][0]._id)',
          {types: catalogueTypes, slug, ids: id ? [id, `drafts.${id}`] : [], versionIds: 'versions.**'},
          {perspective: 'raw'},
        )
      },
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
]

export const preview = {
  select: {title: 'title', subtitle: 'category', media: 'images.0'},
}

export function categoryField({title, value}: (typeof categories)[keyof typeof categories]) {
  return defineField({
    name: 'category',
    type: 'string',
    initialValue: value,
    readOnly: true,
    options: {list: [{title, value}]},
    validation: (rule) => rule.required(),
  })
}
