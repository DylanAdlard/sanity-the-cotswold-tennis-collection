import {Button, Text, TextArea} from '@sanity/ui'
import {useEffect, useState} from 'react'
import {defineField, type TextInputProps, useClient, useFormValue} from 'sanity'

type NotesDocument = {
  _id: string
  _rev: string
  _type: 'editorNotes'
  text: string
}

function NotesEditor({id, elementProps}: {id: string; elementProps: TextInputProps['elementProps']}) {
  const client = useClient({apiVersion: '2026-05-15'})
  const [saved, setSaved] = useState<NotesDocument | null | undefined>(undefined)
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    client.getDocument<NotesDocument>(id).then((note) => {
      if (!active) return
      setSaved(note ?? null)
      setText(note?.text ?? '')
    }).catch(() => {
      if (active) setMessage('Could not load notes. Reload this entry to retry.')
    })
    return () => { active = false }
  }, [client, id])

  async function save() {
    if (saved === undefined) return
    setSaving(true)
    setMessage('')
    try {
      const note = saved
        ? await client.patch(id).ifRevisionId(saved._rev).set({text}).commit<NotesDocument>()
        : await client.create({_id: id, _type: 'editorNotes' as const, text})
      setSaved(note)
      setMessage('Notes saved.')
    } catch (error) {
      const status = (error as {statusCode?: number}).statusCode
      setMessage(status === 409
        ? 'Someone else saved notes for this entry. Copy your changes before reloading.'
        : 'Could not save notes. Your changes are still in the text box.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{display: 'grid', gap: 12}}>
      <TextArea
        id={elementProps.id}
        style={{minHeight: 100}}
        value={text}
        onFocus={elementProps.onFocus}
        onBlur={elementProps.onBlur}
        onChange={(event) => {
          setText(event.currentTarget.value)
          setMessage('')
        }}
        readOnly={elementProps.readOnly || saved === undefined || saving}
        placeholder={saved === undefined && !message ? 'Loading notes…' : undefined}
      />
      <div>
        <Button
          type="button"
          mode="ghost"
          text={saving ? 'Saving…' : 'Save notes'}
          disabled={elementProps.readOnly || saving || saved === undefined || text === (saved?.text ?? '')}
          onClick={save}
        />
      </div>
      <div aria-live="polite">{message && <Text size={1}>{message}</Text>}</div>
    </div>
  )
}

function PrivateNotesInput({elementProps}: TextInputProps) {
  const documentId = useFormValue(['_id'])
  if (typeof documentId !== 'string') return <Text size={1}>Waiting for the entry to load…</Text>
  const id = 'editorNotes.' + documentId.replace(/^(drafts\.|versions\.[^.]+\.)/, '')
  return <NotesEditor key={id} id={id} elementProps={elementProps} />
}

export const privateNotesField = defineField({
  name: 'privateNotes',
  title: 'Private notes',
  type: 'text',
  description: 'Visible to signed-in project members with read access. Use Save notes to save separately from this entry.',
  components: {input: PrivateNotesInput},
})
