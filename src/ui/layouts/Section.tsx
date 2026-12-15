import type { ElementType } from 'react'
import type { ContainerSize } from './Container'
import type { LayoutProps } from './polymorphic'
import { Container } from './Container'
import { viewportOffsetStyle, type ViewportOffset } from './viewport'

export type SectionPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl'
export type SectionTone = 'default' | 'muted' | 'transparent'
type SectionOptions = {
  paddingY?: SectionPadding
  size?: ContainerSize
  tone?: SectionTone
  innerDataPart?: string
  minHeight?: 'content' | 'viewport'
  headerOffset?: ViewportOffset
}
export type SectionProps<C extends ElementType = 'section'> = LayoutProps<C, SectionOptions>

const PADDING: Record<SectionPadding, string> = {
  none: '0', sm: 'var(--space-lg)', md: 'var(--space-xl)',
  lg: 'var(--section-gap)', xl: 'var(--section-gap-lg)',
}
const TONE: Record<SectionTone, string> = {
  default: 'var(--surface-solid)', muted: 'var(--surface-raised)', transparent: 'transparent',
}

/** Full-width section with a centered content container. */
export function Section<C extends ElementType = 'section'>({
  as, paddingY = 'lg', size = 'page', tone = 'default', innerDataPart, minHeight = 'content',
  headerOffset = 'none', children, style, className, ...props
}: SectionProps<C>) {
  const Tag: ElementType = as ?? 'section'
  return <Tag {...props} className={['ui-section', className].filter(Boolean).join(' ')}
    data-height={minHeight} data-offset={typeof headerOffset === 'number' ? 'custom' : headerOffset}
    style={{ background: TONE[tone], paddingBlock: PADDING[paddingY], ...viewportOffsetStyle(headerOffset), ...style }}>
    <Container<'div'> size={size} gutter="page" innerDataPart={innerDataPart} data-section-content="">{children}</Container>
  </Tag>
}
