import type { Layout } from 'react-resizable-panels'

export function readStoredLayout(storageKey: string | undefined): Layout | undefined {
  if (!storageKey || typeof window === 'undefined') return undefined
  try {
    const raw = localStorage.getItem(`onix-layout:${storageKey}`)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined
    if (!Object.values(parsed).every(v => Number.isFinite(v) && v >= 0 && v <= 100)) return undefined
    return parsed as Layout
  } catch { return undefined }
}

export function writeStoredLayout(storageKey: string | undefined, layout: Layout) {
  if (!storageKey || typeof window === 'undefined') return
  try { localStorage.setItem(`onix-layout:${storageKey}`, JSON.stringify(layout)) } catch { /* ignore */ }
}

export function layoutsEqual(a: Layout | undefined, b: Layout | undefined): boolean {
  if (a === b) return true
  if (!a || !b) return false
  const ak = Object.keys(a)
  const bk = Object.keys(b)
  if (ak.length !== bk.length) return false
  return ak.every((k) => Object.hasOwn(b, k) && Math.abs(a[k] - b[k]) < 0.01)
}

