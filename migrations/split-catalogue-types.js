import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtemp, writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {getCliClient} from 'sanity/cli'
import {categories} from '../schemaTypes/catalogueFields'

const client = getCliClient({apiVersion: '2026-05-15'}).withConfig({
  perspective: 'raw',
  useCdn: false,
})
const sourceType = 'catalogueItem'
const categoryTypes = new Map(
  Object.values(categories).map(({value, type}) => [value, type]),
)

async function migrate() {
  const originals = await client.fetch('*[_type == $sourceType]', {sourceType})
  if (!originals.length) {
    console.log('No original catalogue records found.')
    return
  }

  const ids = originals.map(({_id}) => _id)
  const references = await client.fetch('count(*[references($ids)])', {ids})
  assert.equal(references, 0, 'Resolve incoming references before changing the document types.')

  const replacements = originals.map(({_rev, _updatedAt, ...document}) => {
    const type = categoryTypes.get(document.category)
    assert.ok(type, `Unknown category for ${document._id}: ${document.category}`)
    assert.ok(!document._id.startsWith('versions.'), 'A scheduled release requires separate review.')
    const isDraft = document._id.startsWith('drafts.')
    const originalId = document._id.replace(/^drafts\./, '')
    const key = createHash('sha256').update(originalId).digest('hex').slice(0, 32)
    const newId = `catalogue-${key}`
    return {...document, _id: isDraft ? `drafts.${newId}` : newId, _type: type}
  })

  const directory = await mkdtemp(join(tmpdir(), 'tennis-catalogue-migration-'))
  const snapshot = join(directory, 'originals.json')
  await writeFile(snapshot, JSON.stringify(originals, null, 2), {mode: 0o600})
  console.log(`Backed up ${originals.length} records to ${snapshot}`)
  console.table(replacements.map(({_id, _type, category}) => ({_id, _type, category})))

  if (!process.argv.includes('--apply')) return

  const transaction = client.transaction()
  for (const [index, original] of originals.entries()) {
    transaction.patch(original._id, (patch) =>
      patch.ifRevisionId(original._rev).set({category: original.category}),
    )
    transaction.create(replacements[index])
    transaction.delete(original._id)
  }
  await transaction.commit({visibility: 'sync'})

  const remaining = await client.fetch('count(*[_type == $sourceType])', {sourceType})
  assert.equal(remaining, 0, 'Original catalogue records remain.')
  const actual = await client.fetch('*[_id in $ids]', {ids: replacements.map(({_id}) => _id)})
  const byId = new Map(actual.map(({_rev, _updatedAt, ...document}) => [document._id, document]))
  for (const expected of replacements) {
    assert.deepEqual(byId.get(expected._id), expected, `Content changed for ${expected._id}`)
  }
  console.log(`Verified ${replacements.length} migrated records, including drafts.`)
}

migrate().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
