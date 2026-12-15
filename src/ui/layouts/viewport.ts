import type { CSSProperties } from 'react'

export type ViewportOffset = 'none' | 'header' | number

export function viewportOffsetStyle(offset: ViewportOffset): CSSProperties | undefined {
  return typeof offset === 'number'
    ? { '--viewport-header-offset': `${Number.isFinite(offset) ? Math.max(0, offset) : 0}px` } as CSSProperties
    : undefined
}
