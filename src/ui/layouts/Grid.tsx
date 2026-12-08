import type { CSSProperties, ElementType, ReactNode } from 'react'
import type { Space } from './Stack'

const SPACE = {
  none: '0',
  xs: 'var(--space-xs)',
  sm: 'var(--space-sm)',
  md: 'var(--space-md)',
  lg: 'var(--space-lg)',
  xl: 'var(--space-xl)',
} as const

export interface GridProps {
  as?: ElementType
  columns?: 1 | 2 | 3 | 4
  minColumnWidth?: 'sm' | 'md' | 'lg'
  gap?: Space
  align?: 'start' | 'center' | 'end' | 'stretch'
  'data-part'?: string
  children?: ReactNode
}

const ALIGN = { start: 'start', center: 'center', end: 'end', stretch: 'stretch' } as const
const MIN = { sm: '16rem', md: '20rem', lg: '24rem' } as const

/** Standard grid. Use `minColumnWidth` for responsive auto-fit grids. */
export function Grid({
  as: Tag = 'div',
  columns = 1,
  minColumnWidth,
  gap = 'md',
  align = 'stretch',
  children,
  ...rest
}: GridProps) {
  const templateColumns = minColumnWidth
    ? `repeat(auto-fit, minmax(min(${MIN[minColumnWidth]}, 100%), 1fr))`
    : `repeat(${columns}, minmax(0, 1fr))`

  const style: CSSProperties = {
    display: 'grid',
    gridTemplateColumns: templateColumns,
    gap: SPACE[gap],
    alignItems: ALIGN[align],
  }
  return <Tag data-part={rest['data-part']} style={style}>{children}</Tag>
}
