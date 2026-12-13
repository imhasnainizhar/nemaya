'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { z } from 'zod'

const Line = z.object({
  productId: z.number(),
  slug: z.string(),
  title: z.string(),
  colour: z.string(),
  colourLabel: z.string(),
  size: z.string(),
  unitPrice: z.number().int().nonnegative(),
  image: z.string(),
  quantity: z.number().int().min(1).max(10),
})

export type BagLine = z.infer<typeof Line>

const STORAGE_KEY = 'nemaya.bag.v1'
const lineKey = (line: Pick<BagLine, 'productId' | 'colour' | 'size'>) => `${line.productId}:${line.colour}:${line.size}`

type Panel = 'bag' | 'menu' | 'search' | null

type BagContext = {
  lines: BagLine[]
  count: number
  subtotal: number
  add: (line: Omit<BagLine, 'quantity'>, quantity?: number) => void
  setQuantity: (line: BagLine, quantity: number) => void
  remove: (line: BagLine) => void
  clear: () => void
  panel: Panel
  openPanel: (panel: Exclude<Panel, null>) => void
  closePanel: () => void
  lastAdded: string | null
}

const Context = createContext<BagContext | null>(null)

const readStored = (): BagLine[] => {
  try {
    const parsed = z.array(Line).safeParse(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]'))
    return parsed.success ? parsed.data : []
  } catch {
    return []
  }
}

const subscribeHydration = () => () => undefined

export function BagProvider({ children }: { children: ReactNode }) {
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false)
  const [lines, setLines] = useState<BagLine[] | null>(null)
  const [panel, setPanel] = useState<Panel>(null)
  const [lastAdded, setLastAdded] = useState<string | null>(null)
  const current = useMemo(() => lines ?? (hydrated ? readStored() : []), [lines, hydrated])

  useEffect(() => {
    if (lines) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  }, [lines])

  const update = useCallback((next: (prev: BagLine[]) => BagLine[]) => setLines((prev) => next(prev ?? readStored())), [])

  const add = useCallback<BagContext['add']>(
    (line, quantity = 1) => {
      update((prev) => {
        const key = lineKey(line)
        const existing = prev.find((item) => lineKey(item) === key)
        if (existing) return prev.map((item) => (lineKey(item) === key ? { ...item, quantity: Math.min(10, item.quantity + quantity) } : item))
        return [...prev, { ...line, quantity }]
      })
      setLastAdded(lineKey(line))
      setPanel('bag')
    },
    [update],
  )

  const setQuantity = useCallback<BagContext['setQuantity']>(
    (line, quantity) => update((prev) => prev.map((item) => (lineKey(item) === lineKey(line) ? { ...item, quantity: Math.max(1, Math.min(10, quantity)) } : item))),
    [update],
  )

  const remove = useCallback<BagContext['remove']>((line) => update((prev) => prev.filter((item) => lineKey(item) !== lineKey(line))), [update])

  const clear = useCallback(() => update(() => []), [update])

  const value = useMemo<BagContext>(
    () => ({
      lines: current,
      count: current.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: current.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0),
      add,
      setQuantity,
      remove,
      clear,
      panel,
      openPanel: setPanel,
      closePanel: () => setPanel(null),
      lastAdded,
    }),
    [current, add, setQuantity, remove, clear, panel, lastAdded],
  )

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useBag(): BagContext {
  const value = useContext(Context)
  if (!value) throw new Error('useBag must be used inside BagProvider')
  return value
}

export { lineKey }
