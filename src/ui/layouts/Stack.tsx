import type { CSSProperties, ElementType, ReactNode } from 'react'

const SPACE = {
  none: '0',
  xs: 'var(--space-xs)',
  sm: 'var(--space-sm)',
  md: 'var(--space-md)',
  lg: 'var(--space-lg)',
  xl: 'var(--space-xl)',
} as const

export type Space = keyof typeof SPACE

export interface StackProps {
  as?: ElementType
  direction?: 'row' | 'row-reverse' | 'column' | 'column-reverse'
  gap?: Space
  align?: 'start' | 'center' | 'end' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'between' | 'around'
  padding?: Space
  wrap?: boolean
  'data-part'?: string
  children?: ReactNode
}

const ALIGN = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch' } as const
const JUSTIFY = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
} as const

/** Standard flex layout. */
export function Stack({
  as: Tag = 'div',
  direction = 'row',
  gap = 'none',
  align = 'stretch',
  justify = 'start',
  padding = 'none',
  wrap = false,
  children,
  ...rest
}: StackProps) {
  const resolved: CSSProperties = {
    display: 'flex',
    flexDirection: direction,
    gap: SPACE[gap],
    alignItems: ALIGN[align],
    justifyContent: JUSTIFY[justify],
    padding: SPACE[padding],
    flexWrap: wrap ? 'wrap' : undefined,
  }

  return (
    <Tag data-part={rest['data-part']} style={resolved}>
      {children}
    </Tag>
  )
}
