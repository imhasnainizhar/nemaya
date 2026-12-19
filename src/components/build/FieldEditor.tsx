'use client'

import { useId, useState, type ChangeEvent, type ReactNode } from 'react'

import type { FieldSpec } from '@/blocks/spec'

export type PickOption = { id: number; title: string; image: string | null; swatch?: string }
export type MediaOption = { id: number; url: string; alt: string; video?: boolean }
export type EditorOptions = { products: PickOption[]; edits: PickOption[]; media: MediaOption[]; onMediaAdded: (media: MediaOption) => void }

type Values = Record<string, unknown>

export const newRowId = (): string => crypto.randomUUID().replace(/-/g, '').slice(0, 24)

const asString = (value: unknown): string => (typeof value === 'string' ? value : typeof value === 'number' ? String(value) : '')
const asNumber = (value: unknown): number | null => (typeof value === 'number' ? value : null)
const asIds = (value: unknown): number[] => (Array.isArray(value) ? value.filter((item): item is number => typeof item === 'number') : [])
const asRows = (value: unknown): Values[] =>
  Array.isArray(value) ? value.filter((item): item is Values => typeof item === 'object' && item !== null && !Array.isArray(item)) : []

const toLocalInput = (iso: string): string => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function FieldList({ fields, values, onChange, options }: { fields: FieldSpec[]; values: Values; onChange: (next: Values) => void; options: EditorOptions }) {
  return (
    <div className="b-fields">
      {fields.map((spec) => (
        <FieldInput key={spec.name} spec={spec} value={values[spec.name]} onChange={(value) => onChange({ ...values, [spec.name]: value })} options={options} />
      ))}
    </div>
  )
}

function FieldInput({ spec, value, onChange, options }: { spec: FieldSpec; value: unknown; onChange: (value: unknown) => void; options: EditorOptions }) {
  const id = useId()
  const label = (
    <span className="b-label">
      {spec.label}
      {'required' in spec && spec.required ? <span className="b-required" aria-hidden> *</span> : null}
    </span>
  )

  switch (spec.kind) {
    case 'text':
      return (
        <label className="b-field">
          {label}
          <input className="b-input" value={asString(value)} required={spec.required} onChange={(event) => onChange(event.target.value)} />
          {spec.description ? <span className="b-hint">{spec.description}</span> : null}
        </label>
      )
    case 'textarea':
      return (
        <label className="b-field">
          {label}
          <textarea className="b-input b-textarea" rows={4} value={asString(value)} required={spec.required} onChange={(event) => onChange(event.target.value)} />
          {spec.description ? <span className="b-hint">{spec.description}</span> : null}
        </label>
      )
    case 'colour': {
      const text = asString(value)
      const valid = /^#[0-9a-fA-F]{6}$/.test(text)
      return (
        <div className="b-field">
          <label htmlFor={id}>{label}</label>
          <div className="b-colour">
            <input type="color" aria-label={`${spec.label} picker`} value={valid ? text : '#000000'} onChange={(event) => onChange(event.target.value.toUpperCase())} />
            <input id={id} className="b-input" value={text} onChange={(event) => onChange(event.target.value)} aria-invalid={text !== '' && !valid} spellCheck={false} />
          </div>
        </div>
      )
    }
    case 'date':
      return (
        <label className="b-field">
          {label}
          <input
            className="b-input"
            type="datetime-local"
            value={toLocalInput(asString(value))}
            required={spec.required}
            onChange={(event) => onChange(event.target.value ? new Date(event.target.value).toISOString() : null)}
          />
        </label>
      )
    case 'number':
      return (
        <label className="b-field">
          {label}
          <input
            className="b-input"
            type="number"
            inputMode="numeric"
            min={spec.min}
            max={spec.max}
            value={asNumber(value) ?? ''}
            onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))}
          />
        </label>
      )
    case 'checkbox':
      return (
        <label className="b-switch-row">
          <span>
            <span className="b-label">{spec.label}</span>
            {spec.description ? <span className="b-hint">{spec.description}</span> : null}
          </span>
          <input type="checkbox" role="switch" checked={value === true} onChange={(event) => onChange(event.target.checked)} />
        </label>
      )
    case 'select':
      return spec.options.length <= 4 ? (
        <fieldset className="b-field b-fieldset">
          <legend className="b-label">{spec.label}</legend>
          <div className="b-segment" style={{ gridTemplateColumns: `repeat(${spec.options.length}, minmax(0, 1fr))` }}>
            {spec.options.map((option) => (
              <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
                {spec.name === 'seconds' ? `${option.label}s` : option.label}
              </button>
            ))}
          </div>
        </fieldset>
      ) : (
        <label className="b-field">
          {label}
          <select className="b-input" value={asString(value)} onChange={(event) => onChange(event.target.value)}>
            {spec.required ? null : <option value="">None</option>}
            {spec.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      )
    case 'relationship':
      return spec.hasMany ? (
        <ManyPicker spec={spec} value={asIds(value)} onChange={onChange} choices={spec.relationTo === 'products' ? options.products : options.edits} />
      ) : (
        <label className="b-field">
          {label}
          <select className="b-input" value={asNumber(value) ?? ''} onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))}>
            {spec.required ? null : <option value="">None</option>}
            {(spec.relationTo === 'products' ? options.products : options.edits).map((option) => (
              <option key={option.id} value={option.id}>
                {option.title}
              </option>
            ))}
          </select>
        </label>
      )
    case 'upload':
      return <MediaPicker label={spec.label} accept={spec.accept} required={spec.required} description={spec.description} value={asNumber(value)} onChange={onChange} options={options} />
    case 'array':
      return <RowsEditor spec={spec} rows={asRows(value)} onChange={onChange} options={options} />
  }
}

function ManyPicker({ spec, value, onChange, choices }: { spec: Extract<FieldSpec, { kind: 'relationship' }>; value: number[]; onChange: (value: number[]) => void; choices: PickOption[] }) {
  const id = useId()
  const chosen = value.flatMap((item) => choices.find((choice) => choice.id === item) ?? [])
  const left = choices.filter((choice) => !value.includes(choice.id))
  const full = spec.maxRows !== undefined && value.length >= spec.maxRows
  const move = (index: number, by: -1 | 1) => {
    const next = [...value]
    const [item] = next.splice(index, 1)
    if (item === undefined) return
    next.splice(index + by, 0, item)
    onChange(next)
  }

  return (
    <div className="b-field">
      <span className="b-label" id={id}>
        {spec.label}
        {spec.minRows || spec.maxRows ? (
          <span className="b-hint-inline">
            {' '}
            {spec.minRows ?? 0}–{spec.maxRows ?? '∞'}
          </span>
        ) : null}
      </span>
      <ul className="b-picks" aria-labelledby={id}>
        {chosen.map((choice, index) => (
          <li key={choice.id} className="b-pick">
            {choice.image ? (
              /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
              <img src={choice.image} alt="" />
            ) : (
              <span className="b-pick__swatch" style={{ background: choice.swatch }} />
            )}
            <span className="b-pick__title">{choice.title}</span>
            <button type="button" className="b-mini" aria-label={`Move ${choice.title} up`} disabled={index === 0} onClick={() => move(index, -1)}>
              ↑
            </button>
            <button type="button" className="b-mini" aria-label={`Move ${choice.title} down`} disabled={index === chosen.length - 1} onClick={() => move(index, 1)}>
              ↓
            </button>
            <button type="button" className="b-mini" aria-label={`Remove ${choice.title}`} onClick={() => onChange(value.filter((item) => item !== choice.id))}>
              ×
            </button>
          </li>
        ))}
      </ul>
      {left.length && !full ? (
        <select className="b-input b-add-select" value="" aria-label={`Add to ${spec.label}`} onChange={(event) => event.target.value && onChange([...value, Number(event.target.value)])}>
          <option value="">+ Add {spec.relationTo === 'products' ? 'a product' : 'a collection'}</option>
          {left.map((choice) => (
            <option key={choice.id} value={choice.id}>
              {choice.title}
            </option>
          ))}
        </select>
      ) : null}
    </div>
  )
}

type MediaPickerProps = { label: string; accept: 'image' | 'video'; required: boolean; description?: string; value: number | null; onChange: (value: number | null) => void; options: EditorOptions }

/** Shows an image or a muted clip, whichever the file is. */
function MediaThumb({ item }: { item: MediaOption }) {
  return item.video ? (
    <video src={item.url} muted playsInline preload="metadata" aria-label={item.alt} />
  ) : (
    /* eslint-disable-next-line @next/next/no-img-element -- uploaded media */
    <img src={item.url} alt={item.alt} />
  )
}

function MediaPicker({ label, accept, required, description, value, onChange, options }: MediaPickerProps) {
  const [open, setOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const wantsVideo = accept === 'video'
  const library = options.media.filter((item) => Boolean(item.video) === wantsVideo)
  const current = options.media.find((item) => item.id === value)

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    const body = new FormData()
    body.append('file', file)
    body.append('_payload', JSON.stringify({ alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') }))
    try {
      const response = await fetch('/api/media', { method: 'POST', body, credentials: 'same-origin' })
      const json: unknown = await response.json()
      const doc = typeof json === 'object' && json !== null && 'doc' in json ? json.doc : null
      if (!response.ok || typeof doc !== 'object' || doc === null || !('id' in doc) || typeof doc.id !== 'number' || !('url' in doc) || typeof doc.url !== 'string') {
        setError(wantsVideo ? 'That clip could not be uploaded. Use an MP4 or WebM under 4 MB here, or upload bigger clips in the admin Media library.' : 'That image could not be uploaded. Use a JPG, PNG, WebP or SVG.')
        return
      }
      const added = { id: doc.id, url: doc.url, alt: 'alt' in doc && typeof doc.alt === 'string' ? doc.alt : '', video: wantsVideo }
      options.onMediaAdded(added)
      onChange(added.id)
    } catch {
      setError('Upload failed. Check your connection and try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="b-field">
      <span className="b-label">{label}</span>
      <div className="b-media">
        <span className="b-media__current">
          {current ? <MediaThumb item={current} /> : <span>{wantsVideo ? 'No video' : 'No image'}</span>}
        </span>
        <div className="b-media__actions">
          <button type="button" className="b-ghost" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Close library' : 'Choose'}
          </button>
          <label className="b-ghost">
            {uploading ? 'Uploading…' : 'Upload'}
            <input type="file" accept={wantsVideo ? 'video/mp4,video/webm' : 'image/*'} className="visually-hidden" onChange={upload} disabled={uploading} />
          </label>
          {current && !required ? (
            <button type="button" className="b-ghost" onClick={() => onChange(null)}>
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {description ? <span className="b-hint">{description}</span> : null}
      {error ? (
        <span className="b-error" role="alert">
          {error}
        </span>
      ) : null}
      {open ? (
        <div className="b-media__grid" role="listbox" aria-label={`${label} library`}>
          {library.map((item) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={item.id === value}
              onClick={() => {
                onChange(item.id)
                setOpen(false)
              }}
            >
              <MediaThumb item={item} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

const rowTitle = (row: Values, fields: FieldSpec[], options: EditorOptions, index: number, singular: string): string => {
  for (const field of fields) {
    const value = row[field.name]
    if ((field.kind === 'text' || field.kind === 'textarea') && typeof value === 'string' && value.trim()) return value.trim().slice(0, 40)
    if (field.kind === 'relationship' && typeof value === 'number') {
      const found = (field.relationTo === 'products' ? options.products : options.edits).find((option) => option.id === value)
      if (found) return found.title
    }
    if (field.kind === 'select' && typeof value === 'string' && value) return field.options.find((option) => option.value === value)?.label ?? value
  }
  return `${singular} ${index + 1}`
}

function RowsEditor({ spec, rows, onChange, options }: { spec: Extract<FieldSpec, { kind: 'array' }>; rows: Values[]; onChange: (rows: Values[]) => void; options: EditorOptions }) {
  const full = spec.maxRows !== undefined && rows.length >= spec.maxRows
  const atMin = spec.minRows !== undefined && rows.length <= spec.minRows
  const move = (index: number, by: -1 | 1) => {
    const next = [...rows]
    const [row] = next.splice(index, 1)
    if (!row) return
    next.splice(index + by, 0, row)
    onChange(next)
  }

  return (
    <div className="b-field">
      <span className="b-label">
        {spec.label}
        <span className="b-hint-inline"> {rows.length}</span>
      </span>
      <div className="b-rows">
        {rows.map((row, index) => (
          <RowItem
            key={typeof row.id === 'string' ? row.id : index}
            title={rowTitle(row, spec.fields, options, index, spec.singular)}
            first={index === 0}
            last={index === rows.length - 1}
            removable={!atMin}
            onMove={(by) => move(index, by)}
            onRemove={() => onChange(rows.filter((_, rowIndex) => rowIndex !== index))}
          >
            <FieldList fields={spec.fields} values={row} onChange={(next) => onChange(rows.map((item, rowIndex) => (rowIndex === index ? next : item)))} options={options} />
          </RowItem>
        ))}
      </div>
      {full ? null : (
        <button type="button" className="b-dashed" onClick={() => onChange([...rows, { id: newRowId() }])}>
          + Add {spec.singular.toLowerCase()}
        </button>
      )}
    </div>
  )
}

type RowItemProps = { title: string; first: boolean; last: boolean; removable: boolean; onMove: (by: -1 | 1) => void; onRemove: () => void; children: ReactNode }

function RowItem({ title, first, last, removable, onMove, onRemove, children }: RowItemProps) {
  const [open, setOpen] = useState(false)
  const panel = useId()
  return (
    <div className="b-row" data-open={open}>
      <div className="b-row__head">
        <button type="button" className="b-row__toggle" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(!open)}>
          <span className="b-row__chev" aria-hidden>
            ›
          </span>
          {title}
        </button>
        <button type="button" className="b-mini" aria-label={`Move ${title} up`} disabled={first} onClick={() => onMove(-1)}>
          ↑
        </button>
        <button type="button" className="b-mini" aria-label={`Move ${title} down`} disabled={last} onClick={() => onMove(1)}>
          ↓
        </button>
        <button type="button" className="b-mini" aria-label={`Remove ${title}`} disabled={!removable} onClick={onRemove}>
          ×
        </button>
      </div>
      <div id={panel} className="b-row__body" hidden={!open}>
        {children}
      </div>
    </div>
  )
}
