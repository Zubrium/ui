import type { ElementType, ReactNode } from 'react'
import { Container, type ContainerSize } from './Container'

export type SectionPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl'
export type SectionTone = 'default' | 'muted' | 'transparent'

const PADDING: Record<SectionPadding, string> = {
  none: '0',
  sm: 'var(--space-lg)',
  md: 'var(--space-xl)',
  lg: 'var(--section-gap)',
  xl: 'var(--section-gap-lg)',
}

const TONE: Record<SectionTone, string> = {
  default: 'var(--surface-solid)',
  muted: 'var(--surface-raised)',
  transparent: 'transparent',
}

export interface SectionProps {
  as?: ElementType
  id?: string
  paddingY?: SectionPadding
  size?: ContainerSize
  tone?: SectionTone
  'data-part'?: string
  innerDataPart?: string
  children?: ReactNode
}

/** Standard page section: full-width shell + centered container. */
export function Section({
  as = 'section',
  id,
  paddingY = 'lg',
  size = 'page',
  tone = 'default',
  innerDataPart,
  children,
  ...rest
}: SectionProps) {
  return (
    <div data-part={rest['data-part']} style={{ background: TONE[tone], paddingBlock: PADDING[paddingY] }}>
      <Container as={as} id={id} size={size} gutter="page" innerDataPart={innerDataPart}>
        {children}
      </Container>
    </div>
  )
}
