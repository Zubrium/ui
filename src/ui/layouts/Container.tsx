import type { ElementType } from 'react'
import type { LayoutProps } from './polymorphic'

export type ContainerSize = 'sm' | 'md' | 'lg' | 'page'
export type ContainerGutter = 'none' | 'sm' | 'md' | 'page'
type ContainerOptions = { size?: ContainerSize; gutter?: ContainerGutter; innerDataPart?: string }
export type ContainerProps<C extends ElementType = 'div'> = LayoutProps<C, ContainerOptions>

const MAX_WIDTH: Record<ContainerSize, string> = {
  sm: 'var(--layout-width-sm)', md: 'var(--layout-width-md)',
  lg: 'var(--layout-width-lg)', page: 'var(--page-max-width)',
}
const GUTTER: Record<ContainerGutter, string> = {
  none: '0px', sm: 'var(--space-md)', md: 'var(--space-lg)', page: 'var(--page-inline)',
}

/** Full-width guttered shell with a centered content area. */
export function Container<C extends ElementType = 'div'>({
  as, size = 'page', gutter = 'page', innerDataPart, children, style, ...props
}: ContainerProps<C>) {
  const Tag: ElementType = as ?? 'div'
  return <Tag {...props} style={{ width: '100%', paddingInline: GUTTER[gutter], ...style }}>
    <div data-part={innerDataPart} style={{ width: '100%', maxWidth: MAX_WIDTH[size], marginInline: 'auto' }}>{children}</div>
  </Tag>
}
