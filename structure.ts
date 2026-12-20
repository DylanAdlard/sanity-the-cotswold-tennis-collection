import type {StructureBuilder, StructureResolverContext, StructureResolver} from 'sanity/structure'
import {cataloguePeriods, catalogueTypes} from './schemaTypes/catalogueFields'

const apiVersion = '2026-05-15'
const dateAddedTitle = 'Catalogue by date added'
const monthFormat = new Intl.DateTimeFormat('en-GB', {month: 'long', timeZone: 'UTC'})

async function catalogueByDateAdded(S: StructureBuilder, context: StructureResolverContext) {
  const dates = await context.getClient({apiVersion}).fetch<string[]>(
    '*[_type in $types]._createdAt',
    {types: catalogueTypes},
    {perspective: context.perspectiveStack},
  )
  const months = [...new Set(dates.map((date) => date.slice(0, 7)))].sort().reverse()
  const years = new Map<string, string[]>()

  for (const month of months) {
    const year = month.slice(0, 4)
    const yearMonths = years.get(year) ?? []
    yearMonths.push(month)
    years.set(year, yearMonths)
  }

  return S.list().title(dateAddedTitle).items(
    [...years].map(([year, yearMonths]) =>
      S.listItem().id(year).title(year).child(
        S.list().title(year).items(yearMonths.map((month) => {
          const start = new Date(`${month}-01T00:00:00.000Z`)
          const end = new Date(start)
          end.setUTCMonth(end.getUTCMonth() + 1)
          const title = monthFormat.format(start)

          return S.listItem().id(month).title(title).child(
            S.documentList()
              .title(`${title} ${year}`)
              .apiVersion(apiVersion)
              .filter('_type in $types && dateTime(_createdAt) >= dateTime($start) && dateTime(_createdAt) < dateTime($end)')
              .params({types: catalogueTypes, start: start.toISOString(), end: end.toISOString()})
              .defaultOrdering([{field: '_createdAt', direction: 'desc'}])
              .initialValueTemplates([]),
          )
        })),
      ),
    ),
  )
}

const settingsViews = [
  {id: 'landingPageImage', title: 'Landing page'},
  {id: 'collectionHeroImages', title: 'Collection hero images'},
]

async function siteSettings(S: StructureBuilder, context: StructureResolverContext) {
  const id = await context.getClient({apiVersion}).fetch<string | null>(
    '*[_type == "siteSettings"][0]._id',
    {},
    {perspective: 'published'},
  )

  return S.list().title('Site settings').items(settingsViews.map(({id: field, title}) =>
    S.listItem().id(field).title(title).child(
      S.document()
        .schemaType('siteSettings')
        .documentId(id ?? 'siteSettings')
        .title(title)
        .views([S.view.form().id(field).title(title)]),
    ),
  ))
}

const websiteTypes = ['siteSettings', 'aboutPage', 'newsItem']

export const structure: StructureResolver = (S, context) => {
  const groupedTypes = new Set<string>([...websiteTypes, ...catalogueTypes])

  return S.list()
    .title('Content')
    .items([
      S.listItem()
        .id('website')
        .title('Website')
        .child(S.list().title('Website').items([
          S.listItem()
            .id('site-settings')
            .title('Site settings')
            .child(() => siteSettings(S, context)),
          S.documentTypeListItem('aboutPage'),
          S.documentTypeListItem('newsItem').title('News'),
        ])),
      S.divider(),
      S.listItem()
        .id('catalogue-by-category')
        .title('Catalogue by category')
        .child(
          S.list()
            .title('Catalogue by category')
            .items(catalogueTypes.map((type) => S.documentTypeListItem(type))),
        ),
      S.listItem()
        .id('catalogue-by-period')
        .title('Catalogue by period')
        .child(
          S.list()
            .title('Catalogue by period')
            .items(cataloguePeriods.map(({title, value}) =>
              S.listItem()
                .id(value)
                .title(title)
                .child(
                  S.documentList()
                    .title(title)
                    .apiVersion(apiVersion)
                    .filter('_type in $types && coalesce(cataloguePeriod, "undated") == $period')
                    .params({types: catalogueTypes, period: value})
                    .defaultOrdering([{field: 'title', direction: 'asc'}])
                    .initialValueTemplates([]),
                ),
            )),
        ),
      S.listItem()
        .id('catalogue-by-date-added')
        .title(dateAddedTitle)
        .child(() => catalogueByDateAdded(S, context)),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => !groupedTypes.has(item.getId() ?? '')),
    ])
}
