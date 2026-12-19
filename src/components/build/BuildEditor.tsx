'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, useTransition, type CSSProperties, type DragEvent } from 'react'

import { exitBuildMode, publishDrafts, saveLayoutDraft, saveSettingsDraft, type BuildSettings, type SaveResult } from '@/app/(build)/build/actions'
import type { BlockGroup, BlockSpec } from '@/blocks/spec'

import { FieldList, newRowId, type EditorOptions, type MediaOption, type PickOption } from './FieldEditor'
import { PreviewMessage } from './messages'
import { SectionIcon } from './SectionIcon'

export type EditorBlock = { id: string; blockType: string; hidden?: boolean | null } & Record<string, unknown>

type PageChoice = { slug: string; title: string; href: string }

type Props = {
  page: PageChoice
  pages: PageChoice[]
  initialLayout: EditorBlock[]
  initialSettings: BuildSettings
  initiallyUnpublished: boolean
  specs: BlockSpec[]
  presets: Record<string, Record<string, unknown>>
  products: PickOption[]
  edits: PickOption[]
  media: MediaOption[]
}

type Draft = { layout: EditorBlock[]; settings: BuildSettings }
type Status = { kind: 'saved' | 'saving' | 'unsaved' | 'error'; message?: string }
type Selection = { kind: 'block'; id: string } | { kind: 'site' }

const THEMES: { value: BuildSettings['theme']; label: string }[] = [
  { value: 'organic', label: 'Organic' },
  { value: 'black', label: 'Black' },
  { value: 'white', label: 'White' },
  { value: 'forest', label: 'Forest' },
  { value: 'mars', label: 'Mars' },
]

const NAV_LAYOUTS: { value: BuildSettings['navLayout']; label: string }[] = [
  { value: 'classic', label: 'Classic' },
  { value: 'floating', label: 'Floating' },
  { value: 'dock', label: 'Dock' },
]

const GROUP_LABEL: Record<BlockGroup, string> = { hero: 'Heroes', content: 'Content', motion: 'Motion' }
const HERO_SWAP: Record<string, string> = { heroCampaign: 'heroSlides', heroSlides: 'heroCampaign' }
const SUB_FIELDS = ['headline', 'heading', 'title', 'lineOne']

const subtitle = (block: EditorBlock): string => {
  if (block.blockType === 'heroSlides' && Array.isArray(block.slides)) return `${block.slides.length} slides`
  for (const field of SUB_FIELDS) {
    const value = block[field]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

const money = (cents: number) => (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)

export function BuildEditor({ page, pages, initialLayout, initialSettings, initiallyUnpublished, specs, presets, products, edits, media: initialMedia }: Props) {
  const router = useRouter()
  const [draft, setDraft] = useState<Draft>({ layout: initialLayout, settings: initialSettings })
  const [selection, setSelection] = useState<Selection>(initialLayout[0] ? { kind: 'block', id: initialLayout[0].id } : { kind: 'site' })
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop')
  const [status, setStatus] = useState<Status>({ kind: 'saved' })
  const [unpublished, setUnpublished] = useState(initiallyUnpublished)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [libraryGroup, setLibraryGroup] = useState<BlockGroup | 'all'>('all')
  const [fresh, setFresh] = useState<string | null>(null)
  const [toast, setToast] = useState<{ text: string; undo?: boolean } | null>(null)
  const [media, setMedia] = useState(initialMedia)
  const [dragging, setDragging] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  const [publishing, startPublishing] = useTransition()
  const [leaving, startLeaving] = useTransition()

  const history = useRef<{ draft: Draft; key: string; at: number }[]>([])
  const [canUndo, setCanUndo] = useState(false)
  const [restores, setRestores] = useState(0)
  const dirty = useRef({ layout: false, settings: false })
  const queue = useRef<Promise<void>>(Promise.resolve())
  const frame = useRef<HTMLIFrameElement>(null)
  const latest = useRef(draft)

  const specFor = useCallback((slug: string) => specs.find((spec) => spec.slug === slug), [specs])

  const post = useCallback((message: PreviewMessage) => {
    frame.current?.contentWindow?.postMessage(message, window.location.origin)
  }, [])

  const commit = useCallback((next: Draft) => {
    latest.current = next
    setDraft(next)
  }, [])

  const change = useCallback(
    (key: string | null, part: 'layout' | 'settings', update: (current: Draft) => Draft) => {
      const current = latest.current
      const last = history.current[history.current.length - 1]
      const now = Date.now()
      if (key === null || !last || last.key !== key || now - last.at > 1200) history.current = [...history.current.slice(-49), { draft: current, key: key ?? '', at: now }]
      else last.at = now
      commit(update(current))
      dirty.current[part] = true
      setCanUndo(true)
      setStatus({ kind: 'unsaved' })
      setVersion((value) => value + 1)
    },
    [commit],
  )

  const flush = useCallback((): Promise<void> => {
    queue.current = queue.current.then(async () => {
      const { layout, settings } = dirty.current
      if (!layout && !settings) return
      dirty.current = { layout: false, settings: false }
      setStatus({ kind: 'saving' })
      const results: SaveResult[] = []
      if (layout) results.push(await saveLayoutDraft(page.slug, latest.current.layout))
      if (settings) results.push(await saveSettingsDraft(latest.current.settings))
      const failed = results.find((result): result is Extract<SaveResult, { ok: false }> => !result.ok)
      if (failed) {
        dirty.current = { layout: dirty.current.layout || layout, settings: dirty.current.settings || settings }
        setStatus({ kind: 'error', message: failed.message })
        return
      }
      setUnpublished(true)
      setStatus({ kind: 'saved' })
      post({ type: 'nemaya:refresh' })
    })
    return queue.current
  }, [page.slug, post])

  useEffect(() => {
    if (version === 0) return
    const timer = window.setTimeout(() => void flush(), 700)
    return () => window.clearTimeout(timer)
  }, [version, flush])

  const undo = useCallback(() => {
    const previous = history.current.pop()
    if (!previous) return
    commit(previous.draft)
    setRestores((value) => value + 1)
    setCanUndo(history.current.length > 0)
    dirty.current = { layout: true, settings: true }
    setStatus({ kind: 'unsaved' })
    setVersion((value) => value + 1)
    setToast(null)
  }, [commit])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z' && !event.shiftKey && !typing) {
        event.preventDefault()
        undo()
      }
      if (event.key === 'Escape') setLibraryOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return
      const parsed = PreviewMessage.safeParse(event.data)
      if (!parsed.success) return
      if (parsed.data.type === 'nemaya:select') setSelection({ kind: 'block', id: parsed.data.id })
      if (parsed.data.type === 'nemaya:move-spot') {
        const { id, index, x, y } = parsed.data
        setSelection({ kind: 'block', id })
        change(`block:${id}`, 'layout', (current) => ({
          ...current,
          layout: current.layout.map((block) => {
            // Shop the look keeps its dots in `spots`, the campaign hero in `hotspots`.
            const key = Array.isArray(block.spots) ? 'spots' : Array.isArray(block.hotspots) ? 'hotspots' : null
            const list = key ? block[key] : null
            if (block.id !== id || !key || !Array.isArray(list)) return block
            return { ...block, [key]: list.map((spot: unknown, spotIndex: number) => (spotIndex === index && spot && typeof spot === 'object' ? { ...spot, x, y } : spot)) }
          }),
        }))
      }
      if (parsed.data.type === 'nemaya:ready') post({ type: 'nemaya:highlight', id: selection.kind === 'block' ? selection.id : null })
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [post, selection, change])

  useEffect(() => {
    post({ type: 'nemaya:highlight', id: selection.kind === 'block' ? selection.id : null })
  }, [selection, post])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!fresh) return
    const timer = window.setTimeout(() => setFresh(null), 2400)
    return () => window.clearTimeout(timer)
  }, [fresh])

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current.layout || dirty.current.settings) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const updateBlock = (id: string, next: Record<string, unknown>) =>
    change(`block:${id}`, 'layout', (current) => ({ ...current, layout: current.layout.map((block) => (block.id === id ? { ...block, ...next, id, blockType: block.blockType } : block)) }))

  const toggleHidden = (id: string) =>
    change(null, 'layout', (current) => ({ ...current, layout: current.layout.map((block) => (block.id === id ? { ...block, hidden: !block.hidden } : block)) }))

  const moveBlock = (id: string, to: number) =>
    change(null, 'layout', (current) => {
      const from = current.layout.findIndex((block) => block.id === id)
      if (from < 0 || to < 0 || to >= current.layout.length || from === to) return current
      const layout = [...current.layout]
      const [block] = layout.splice(from, 1)
      if (!block) return current
      layout.splice(to, 0, block)
      return { ...current, layout }
    })

  const removeBlock = (id: string) => {
    const label = specFor(draft.layout.find((block) => block.id === id)?.blockType ?? '')?.label ?? 'Section'
    change(null, 'layout', (current) => ({ ...current, layout: current.layout.filter((block) => block.id !== id) }))
    setSelection({ kind: 'site' })
    setToast({ text: `${label} removed`, undo: true })
  }

  const addBlock = (slug: string) => {
    const preset = presets[slug]
    if (!preset) return
    const block: EditorBlock = { ...preset, blockType: slug, id: newRowId() }
    const anchor = selection.kind === 'block' ? draft.layout.findIndex((item) => item.id === selection.id) : -1
    change(`add:${block.id}`, 'layout', (current) => {
      const layout = [...current.layout]
      layout.splice(anchor < 0 ? layout.length : anchor + 1, 0, block)
      return { ...current, layout }
    })
    setSelection({ kind: 'block', id: block.id })
    setFresh(block.id)
    setLibraryOpen(false)
    setToast({ text: `${specFor(slug)?.label ?? 'Section'} added` })
  }

  const swapHero = (block: EditorBlock) => {
    const target = HERO_SWAP[block.blockType]
    const preset = target ? presets[target] : undefined
    if (!target || !preset) return
    change(null, 'layout', (current) => ({
      ...current,
      layout: current.layout.map((item) => (item.id === block.id ? { ...preset, blockType: target, id: block.id, hidden: block.hidden } : item)),
    }))
  }

  const setSettings = (key: keyof BuildSettings, value: BuildSettings[keyof BuildSettings]) =>
    change(`settings:${key}`, 'settings', (current) => ({ ...current, settings: { ...current.settings, [key]: value } }))

  const publish = () =>
    startPublishing(async () => {
      await flush()
      if (dirty.current.layout || dirty.current.settings) return
      const result = await publishDrafts(page.slug)
      if (!result.ok) {
        setStatus({ kind: 'error', message: result.message })
        return
      }
      setUnpublished(false)
      setToast({ text: 'Published. Your changes are live.' })
      post({ type: 'nemaya:refresh' })
    })

  const exit = () =>
    startLeaving(async () => {
      await flush()
      await exitBuildMode()
    })

  const switchPage = (slug: string) =>
    startLeaving(async () => {
      await flush()
      router.push(`/build?page=${encodeURIComponent(slug)}`)
    })

  const onDrop = (event: DragEvent, index: number) => {
    event.preventDefault()
    if (dragging) moveBlock(dragging, index)
    setDragging(null)
  }

  const options: EditorOptions = {
    products,
    edits,
    media,
    onMediaAdded: (item) => setMedia((current) => [item, ...current.filter((existing) => existing.id !== item.id)]),
  }

  const selectedBlock = selection.kind === 'block' ? draft.layout.find((block) => block.id === selection.id) : undefined
  const selectedSpec = selectedBlock ? specFor(selectedBlock.blockType) : undefined
  const statusText =
    status.kind === 'saving' ? 'Saving…' : status.kind === 'unsaved' ? 'Unsaved changes' : status.kind === 'error' ? status.message : unpublished ? 'Draft saved · not live yet' : 'All changes are live'
  const libraryItems = specs.filter((spec) => presets[spec.slug] && (libraryGroup === 'all' || spec.group === libraryGroup))
  const anchorLabel = selectedSpec?.label

  return (
    <div className="b-app" data-busy={leaving}>
      <header className="b-top">
        <div className="b-top__brand">
          <span className="b-top__name">{draft.settings.storeName}</span>
          <span className="b-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
            </svg>
            Build mode
          </span>
        </div>
        <div className="b-top__middle">
          <label htmlFor="b-page" className="visually-hidden">
            Page
          </label>
          <select id="b-page" className="b-dark-select" value={page.slug} onChange={(event) => switchPage(event.target.value)}>
            {pages.map((choice) => (
              <option key={choice.slug} value={choice.slug}>
                {choice.title}
              </option>
            ))}
          </select>
          <div className="b-devices" role="group" aria-label="Preview size">
            <button type="button" aria-label="Desktop preview" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="3" y="4" width="18" height="12" rx="2" />
                <path d="M8 20h8M12 16v4" />
              </svg>
            </button>
            <button type="button" aria-label="Phone preview" aria-pressed={device === 'phone'} onClick={() => setDevice('phone')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="7" y="3" width="10" height="18" rx="2" />
                <path d="M11 18h2" />
              </svg>
            </button>
          </div>
          <button type="button" className="b-icon" aria-label="Undo" onClick={undo} disabled={!canUndo}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
            </svg>
          </button>
        </div>
        <div className="b-top__end">
          <span className="b-status" role="status" data-kind={status.kind}>
            <span className="b-status__dot" aria-hidden />
            {statusText}
          </span>
          <button type="button" className="b-exit" onClick={exit} disabled={leaving}>
            Exit
          </button>
          <button type="button" className="b-publish" onClick={publish} disabled={publishing || (!unpublished && status.kind === 'saved')}>
            {publishing ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </header>

      <nav className="b-outline" aria-label="Page sections">
        <div className="b-panel-head">
          <span>Sections</span>
          <span>{page.title}</span>
        </div>
        <ul className="b-sections">
          {draft.layout.map((block, index) => {
            const spec = specFor(block.blockType)
            const current = selection.kind === 'block' && selection.id === block.id
            return (
              <li
                key={block.id}
                className="b-section"
                data-current={current}
                data-hidden={Boolean(block.hidden)}
                data-fresh={fresh === block.id}
                data-dragging={dragging === block.id}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = 'move'
                  setDragging(block.id)
                }}
                onDragEnd={() => setDragging(null)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => onDrop(event, index)}
                style={{ '--i': index } as CSSProperties}
              >
                <span className="b-grip" aria-hidden>
                  ⋮⋮
                </span>
                <button type="button" className="b-section__pick" aria-current={current ? 'true' : undefined} onClick={() => setSelection({ kind: 'block', id: block.id })}>
                  <span>{spec?.label ?? block.blockType}</span>
                  <span className="b-section__sub">{subtitle(block)}</span>
                </button>
                <span className="b-section__tools">
                  <button type="button" className="b-mini" aria-label={`Move ${spec?.label} up`} disabled={index === 0} onClick={() => moveBlock(block.id, index - 1)}>
                    ↑
                  </button>
                  <button type="button" className="b-mini" aria-label={`Move ${spec?.label} down`} disabled={index === draft.layout.length - 1} onClick={() => moveBlock(block.id, index + 1)}>
                    ↓
                  </button>
                  <button type="button" className="b-eye" aria-label={block.hidden ? `Show ${spec?.label}` : `Hide ${spec?.label}`} aria-pressed={Boolean(block.hidden)} onClick={() => toggleHidden(block.id)}>
                    {block.hidden ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                        <path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5.5 0 9 6 9 6a15.6 15.6 0 0 1-3.2 3.9M6.4 7.4C4.2 9 3 12 3 12s3.5 6 9 6a9 9 0 0 0 3.7-.8" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                        <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" />
                        <circle cx="12" cy="12" r="2.5" />
                      </svg>
                    )}
                  </button>
                </span>
              </li>
            )
          })}
        </ul>
        <button type="button" className="b-add" aria-expanded={libraryOpen} aria-controls="b-library" onClick={() => setLibraryOpen(!libraryOpen)}>
          + Add section
        </button>
      </nav>

      <div id="b-library" className="b-library" role="dialog" aria-modal="false" aria-labelledby="b-library-title" data-open={libraryOpen} inert={!libraryOpen}>
        <div className="b-panel-head">
          <span id="b-library-title">Add a section</span>
          <button type="button" className="b-icon b-icon--light" aria-label="Close section library" onClick={() => setLibraryOpen(false)}>
            ×
          </button>
        </div>
        <p className="b-library__where">{anchorLabel ? `Adds below ${anchorLabel}` : 'Adds at the end of the page'}</p>
        <div className="b-chips" role="radiogroup" aria-label="Filter sections">
          {(['all', 'hero', 'content', 'motion'] as const).map((group) => (
            <button key={group} type="button" role="radio" aria-checked={libraryGroup === group} onClick={() => setLibraryGroup(group)}>
              {group === 'all' ? 'All' : GROUP_LABEL[group]}
            </button>
          ))}
        </div>
        <ul className="b-library__list">
          {libraryItems.map((spec, index) => (
            <li key={spec.slug} style={{ '--i': index } as CSSProperties}>
              <button type="button" className="b-lib-item" onClick={() => addBlock(spec.slug)}>
                <span className="b-lib-item__thumb" data-group={spec.group} aria-hidden>
                  <SectionIcon slug={spec.slug} />
                </span>
                <span className="b-lib-item__text">
                  <span className="b-lib-item__name">
                    {spec.label}
                    {spec.group === 'motion' ? <span className="b-tag">Motion</span> : null}
                  </span>
                  <span>{spec.description}</span>
                </span>
                <span className="b-lib-item__plus" aria-hidden>
                  +
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <main className="b-stage" data-device={device}>
        <div className="b-frame">
          <iframe ref={frame} src={page.href} title={`Preview of ${page.title}`} />
        </div>
      </main>

      <aside className="b-inspector" aria-label="Inspector">
        <div className="b-tabs" role="tablist" aria-label="Inspector">
          <button type="button" role="tab" aria-selected={selection.kind === 'block'} disabled={!draft.layout[0]} onClick={() => draft.layout[0] && setSelection({ kind: 'block', id: selectedBlock?.id ?? draft.layout[0].id })}>
            Section
          </button>
          <button type="button" role="tab" aria-selected={selection.kind === 'site'} onClick={() => setSelection({ kind: 'site' })}>
            Site
          </button>
        </div>
        <div className="b-inspector__body" role="tabpanel">
          {selectedBlock && selectedSpec ? (
            <div className="b-pane" key={`${selectedBlock.id}:${restores}`}>
              <div className="b-pane__head">
                <span>{page.title} · Section</span>
                <span className="b-pane__title">{selectedSpec.label}</span>
              </div>
              {HERO_SWAP[selectedBlock.blockType] ? (
                <fieldset className="b-fieldset">
                  <legend className="b-label">Layout</legend>
                  <div className="b-hero-options">
                    <button type="button" className="b-hero-option" aria-pressed={selectedBlock.blockType === 'heroCampaign'} onClick={() => selectedBlock.blockType !== 'heroCampaign' && swapHero(selectedBlock)}>
                      <span className="b-hero-thumb b-hero-thumb--a" aria-hidden>
                        <span />
                        <span />
                      </span>
                      <span className="b-hero-option__name">A · Shoppable campaign</span>
                      <span>One image, product hotspots</span>
                    </button>
                    <button type="button" className="b-hero-option" aria-pressed={selectedBlock.blockType === 'heroSlides'} onClick={() => selectedBlock.blockType !== 'heroSlides' && swapHero(selectedBlock)}>
                      <span className="b-hero-thumb b-hero-thumb--b" aria-hidden>
                        <span />
                        <span />
                        <span />
                        <span />
                      </span>
                      <span className="b-hero-option__name">B · Collection slideshow</span>
                      <span>Cycles your collections</span>
                    </button>
                  </div>
                </fieldset>
              ) : null}
              {selectedSpec.motion ? (
                <div className="b-note">
                  <span className="b-note__tag">Motion</span>
                  <span>{selectedSpec.motion}</span>
                  <span className="b-note__fine">With motion set to Calm, or for visitors who ask for less motion, it holds still.</span>
                </div>
              ) : null}
              <FieldList fields={selectedSpec.fields} values={selectedBlock} onChange={(next) => updateBlock(selectedBlock.id, next)} options={options} />
              <label className="b-switch-row">
                <span className="b-label">Hidden on the live site</span>
                <input type="checkbox" role="switch" checked={Boolean(selectedBlock.hidden)} onChange={() => toggleHidden(selectedBlock.id)} />
              </label>
              <button type="button" className="b-danger" onClick={() => removeBlock(selectedBlock.id)}>
                Remove section
              </button>
            </div>
          ) : (
            <div className="b-pane" key={`site:${restores}`}>
              <span className="b-pane__title">Site settings</span>
              <label className="b-field">
                <span className="b-label">Store name</span>
                <input className="b-input" value={draft.settings.storeName} maxLength={40} onChange={(event) => setSettings('storeName', event.target.value)} />
              </label>
              <label className="b-field">
                <span className="b-label">Announcement bar</span>
                <input className="b-input" value={draft.settings.announcement} maxLength={160} onChange={(event) => setSettings('announcement', event.target.value)} />
              </label>
              <div className="b-two">
                <label className="b-field">
                  <span className="b-label">Free shipping from</span>
                  <input
                    className="b-input"
                    inputMode="decimal"
                    defaultValue={money(draft.settings.freeShippingFrom)}
                    onChange={(event) => {
                      const value = Number(event.target.value)
                      if (Number.isFinite(value) && value >= 0) setSettings('freeShippingFrom', Math.round(value * 100))
                    }}
                  />
                </label>
                <label className="b-field">
                  <span className="b-label">Shipping fee</span>
                  <input
                    className="b-input"
                    inputMode="decimal"
                    defaultValue={money(draft.settings.shippingFee)}
                    onChange={(event) => {
                      const value = Number(event.target.value)
                      if (Number.isFinite(value) && value >= 0) setSettings('shippingFee', Math.round(value * 100))
                    }}
                  />
                </label>
              </div>
              <label className="b-field">
                <span className="b-label">Currency</span>
                <select className="b-input" value={draft.settings.currency} onChange={(event) => setSettings('currency', event.target.value === 'EUR' ? 'EUR' : event.target.value === 'GBP' ? 'GBP' : 'USD')}>
                  <option value="USD">USD $</option>
                  <option value="GBP">GBP £</option>
                  <option value="EUR">EUR €</option>
                </select>
              </label>
              <fieldset className="b-fieldset">
                <legend className="b-label">Colour scheme</legend>
                <div className="b-segment" style={{ gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' }}>
                  {THEMES.map((theme) => (
                    <button key={theme.value} type="button" aria-pressed={draft.settings.theme === theme.value} onClick={() => setSettings('theme', theme.value)}>
                      {theme.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="b-fieldset">
                <legend className="b-label">Navigation on desktop</legend>
                <div className="b-segment" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
                  {NAV_LAYOUTS.map((layout) => (
                    <button key={layout.value} type="button" aria-pressed={draft.settings.navLayout === layout.value} onClick={() => setSettings('navLayout', layout.value)}>
                      {layout.label}
                    </button>
                  ))}
                </div>
                <span className="b-hint">Phones and tablets always use the classic bar.</span>
              </fieldset>
              <label className="b-switch-row">
                <span>
                  <span className="b-label">See-through nav on Home</span>
                  <span className="b-hint">Turns solid when visitors scroll</span>
                </span>
                <input type="checkbox" role="switch" checked={draft.settings.transparentNav} onChange={(event) => setSettings('transparentNav', event.target.checked)} />
              </label>
              <fieldset className="b-fieldset">
                <legend className="b-label">Style</legend>
                <div className="b-segment" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                  <button type="button" aria-pressed={draft.settings.style === 'modern'} onClick={() => setSettings('style', 'modern')}>
                    Modern
                  </button>
                  <button type="button" aria-pressed={draft.settings.style === 'minimal'} onClick={() => setSettings('style', 'minimal')}>
                    Minimal
                  </button>
                </div>
                <span className="b-hint">Minimal squares off every corner and puts the menu against the screen edge.</span>
              </fieldset>
              {draft.settings.style === 'minimal' ? (
                <label className="b-switch-row">
                  <span>
                    <span className="b-label">Gaps between cards</span>
                    <span className="b-hint">Off packs products and tiles edge to edge</span>
                  </span>
                  <input type="checkbox" role="switch" checked={draft.settings.minimalGaps} onChange={(event) => setSettings('minimalGaps', event.target.checked)} />
                </label>
              ) : null}
              <fieldset className="b-fieldset">
                <legend className="b-label">Motion</legend>
                <div className="b-segment" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                  <button type="button" aria-pressed={draft.settings.motion === 'full'} onClick={() => setSettings('motion', 'full')}>
                    Full
                  </button>
                  <button type="button" aria-pressed={draft.settings.motion === 'calm'} onClick={() => setSettings('motion', 'calm')}>
                    Calm
                  </button>
                </div>
                <span className="b-hint">Visitors who ask their device for less motion always get the calm version.</span>
              </fieldset>
              <div className="b-fixed">
                <span>
                  <strong>Sign in</strong> · Email code only
                </span>
                <span>Fixed</span>
              </div>
            </div>
          )}
        </div>
      </aside>

      <div className="b-toast" role="status" data-show={Boolean(toast)}>
        {toast ? (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9FD39A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m5 12 5 5 9-10" />
            </svg>
            {toast.text}
            {toast.undo ? (
              <button type="button" onClick={undo}>
                Undo
              </button>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  )
}
