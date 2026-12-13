import type { CSSProperties, ElementType, ReactNode } from 'react'

export type PositionType = 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky'
export type PositionInset = 'none' | 'auto' | 'headerTop' | 'pageInline'
export type PositionLayer = 'base' | 'navigation' | 'cookie' | 'overlay'

const INSET: Record<PositionInset, string | undefined> = {
  none: '0px',
  auto: 'auto',
  headerTop: 'var(--header-top, var(--header-fixed-top))',
  pageInline: 'var(--page-inline)',
}

const Z: Record<PositionLayer, string | number> = {
  base: 'auto',
  navigation: 'var(--layer-navigation)',
  cookie: 'var(--layer-cookie-notice)',
  overlay: 'var(--layer-modal)',
}

export interface PositionProps {
  as?: ElementType
  position?: PositionType
  top?: PositionInset | number | string
  right?: PositionInset | number | string
  bottom?: PositionInset | number | string
  left?: PositionInset | number | string
  insetX?: boolean
  layer?: PositionLayer
  pointerEvents?: 'auto' | 'none'
  'data-part'?: string
  children?: ReactNode
}

/** Standard positioning primitive. */
export function Position({
  as: Tag = 'div',
  position = 'static',
  top,
  right,
  bottom,
  left,
  insetX = false,
  layer = 'base',
  pointerEvents,
  children,
  ...rest
}: PositionProps) {
    const resolve = (v: PositionInset | number | string | undefined, fallback?: string | number) => {
    if (v === undefined) return fallback
    if (typeof v === 'number') return v
    return INSET[v as PositionInset] ?? v
  }
  const style: CSSProperties = {
    position,
    top: resolve(top),
    right: resolve(right, insetX ? 0 : undefined),
    bottom: resolve(bottom),
    left: resolve(left, insetX ? 0 : undefined),
    zIndex: Z[layer],
    pointerEvents,
  }
  return <Tag data-part={rest['data-part']} style={style}>{children}</Tag>
}
