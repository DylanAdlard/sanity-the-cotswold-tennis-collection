import {defineArrayMember, defineField, defineType} from 'sanity'
import {SiteSettingsInput} from './siteSettingsInput'

export const siteSettingsType = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  components: {input: SiteSettingsInput},
  fields: [
    defineField({
      name: 'landingPageImage',
      title: 'Landing page background image',
      type: 'image',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'landingPageTitle',
      title: 'Headline',
      type: 'string',
      initialValue: 'Kept for its',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'landingPageTitleAccent',
      title: 'Headline second line',
      type: 'string',
      description: 'Optional second line, displayed in italics.',
      initialValue: 'character.',
    }),
    defineField({
      name: 'landingPageSubtitle',
      title: 'Subtitle',
      type: 'text',
      rows: 2,
      initialValue: 'Antique tennis rackets, sporting art and objects that tell the story of lawn tennis.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'collectionHeroImages',
      title: 'Collection hero images',
      type: 'array',
      description: 'Images rotate in this order on the collection page.',
      of: [
        defineArrayMember({
          name: 'collectionHeroImage',
          title: 'Hero image',
          type: 'image',
          options: {hotspot: true},
          validation: (rule) => rule.required().assetRequired(),
          fields: [
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {select: {title: 'caption', media: 'asset'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
