import type { CSSProperties, ElementType } from 'react'
import { GLOBAL_LAYERS, LOCAL_LAYERS, type GlobalLayer, type LocalLayer } from '@/styles/layers'
import { SPACE } from './spacing'
import type { LayoutProps } from './polymorphic'

export type PositionType = 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky'
export type PositionInset = 'none' | 'auto' | 'headerTop' | 'pageInline'
export type PositionLayer = 'base' | 'overlay' | GlobalLayer
export type PositionOffset = PositionInset | keyof typeof SPACE | number | (string & {})
export type PositionPlacement = 'block-start-inline-start' | 'block-start-inline-end' |
  'block-end-inline-start' | 'block-end-inline-end' | 'center'

type PositionOptions = {
  position?: PositionType
  placement?: PositionPlacement
  inset?: PositionOffset
  insetX?: boolean
  insetInline?: PositionOffset
  insetBlock?: PositionOffset
  insetInlineStart?: PositionOffset
  insetInlineEnd?: PositionOffset
  insetBlockStart?: PositionOffset
  insetBlockEnd?: PositionOffset
  top?: PositionOffset
  right?: PositionOffset
  bottom?: PositionOffset
  left?: PositionOffset
  pointerEvents?: 'auto' | 'none'
  clip?: boolean
} & ({ layer?: PositionLayer; localLayer?: never } | { layer?: never; localLayer: LocalLayer })

export type PositionProps<C extends ElementType = 'div'> = LayoutProps<C, PositionOptions>

const INSETS: Record<string, string> = {
  none: '0px', auto: 'auto',
  headerTop: 'var(--header-top, var(--header-fixed-top))',
  pageInline: 'var(--page-inline)',
}
const PLACEMENTS: Record<PositionPlacement, CSSProperties> = {
  'block-start-inline-start': { insetBlockStart: 0, insetInlineStart: 0 },
  'block-start-inline-end': { insetBlockStart: 0, insetInlineEnd: 0 },
  'block-end-inline-start': { insetBlockEnd: 0, insetInlineStart: 0 },
  'block-end-inline-end': { insetBlockEnd: 0, insetInlineEnd: 0 },
  center: { top: '50%', left: '50%', translate: '-50% -50%' },
}

function offset(value: PositionOffset | undefined): string | number | undefined {
  if (value === undefined || typeof value === 'number') return value
  if (Object.hasOwn(SPACE, value)) return SPACE[value as keyof typeof SPACE]
  return Object.hasOwn(INSETS, value) ? INSETS[value] : value
}

/** Presentation only. Use Dialog and Popover for interactive surfaces. */
export function Position<C extends ElementType = 'div'>({
  as, position = 'static', placement, inset, insetX = false, insetInline, insetBlock,
  insetInlineStart, insetInlineEnd, insetBlockStart, insetBlockEnd,
  top, right, bottom, left, layer = 'base', localLayer, pointerEvents, clip = false, style, ...props
}: PositionProps<C>) {
  const Tag: ElementType = as ?? 'div'
  const all = offset(inset)
  const preset = PLACEMENTS[placement!]
  const inlineOverride = all !== undefined || insetX || insetInline !== undefined ||
    insetInlineStart !== undefined || insetInlineEnd !== undefined || left !== undefined || right !== undefined
  const blockOverride = all !== undefined || insetBlock !== undefined ||
    insetBlockStart !== undefined || insetBlockEnd !== undefined || top !== undefined || bottom !== undefined
  const centerInline = placement === 'center' && !inlineOverride
  const centerBlock = placement === 'center' && !blockOverride
  const resolved: CSSProperties = {
    position,
    zIndex: localLayer ? LOCAL_LAYERS[localLayer] :
      layer === 'base' ? 'auto' : GLOBAL_LAYERS[layer === 'overlay' ? 'modal' : layer],
    pointerEvents,
    overflow: clip ? 'clip' : undefined,
    ...((centerInline || centerBlock) && { translate: `${centerInline ? '-50%' : '0'} ${centerBlock ? '-50%' : '0'}` }),
    top: offset(top) ?? all ?? (centerBlock ? '50%' : undefined),
    right: offset(right) ?? (insetX ? 0 : all),
    bottom: offset(bottom) ?? all,
    left: offset(left) ?? (insetX ? 0 : all ?? (centerInline ? '50%' : undefined)),
    insetInlineStart: offset(insetInlineStart) ?? offset(insetInline) ?? (!inlineOverride ? preset?.insetInlineStart : undefined),
    insetInlineEnd: offset(insetInlineEnd) ?? offset(insetInline) ?? (!inlineOverride ? preset?.insetInlineEnd : undefined),
    insetBlockStart: offset(insetBlockStart) ?? offset(insetBlock) ?? (!blockOverride ? preset?.insetBlockStart : undefined),
    insetBlockEnd: offset(insetBlockEnd) ?? offset(insetBlock) ?? (!blockOverride ? preset?.insetBlockEnd : undefined),
    ...style,
  }
  return <Tag {...props} style={resolved} />
}
