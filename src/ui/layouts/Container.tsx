import type { CSSProperties, ElementType, ReactNode } from 'react'

export type ContainerSize = 'sm' | 'md' | 'lg' | 'page'
export type ContainerGutter = 'none' | 'sm' | 'md' | 'page'

const MAX_WIDTH: Record<ContainerSize, string> = {
  sm: 'var(--layout-width-sm)',
  md: 'var(--layout-width-md)',
  lg: 'var(--layout-width-lg)',
  page: 'var(--page-max-width)',
}

const GUTTER: Record<ContainerGutter, string> = {
  none: '0px',
  sm: 'var(--space-md)',
  md: 'var(--space-lg)',
  page: 'var(--page-inline)',
}

export interface ContainerProps {
  as?: ElementType
  id?: string
  size?: ContainerSize
  gutter?: ContainerGutter
  'data-part'?: string
  innerDataPart?: string
  children?: ReactNode
}

/** Standard content grid: full-width guttered outer + centered max-width inner. */
export function Container({
  as: Tag = 'div',
  id,
  size = 'page',
  gutter = 'page',
  innerDataPart,
  children,
  ...rest
}: ContainerProps) {
  const outer: CSSProperties = { width: '100%', paddingInline: GUTTER[gutter] }
  const inner: CSSProperties = { width: '100%', maxWidth: MAX_WIDTH[size], marginInline: 'auto' }
  return (
    <Tag id={id} data-part={rest['data-part']} style={outer}>
      <div data-part={innerDataPart} style={inner}>{children}</div>
    </Tag>
  )
}
