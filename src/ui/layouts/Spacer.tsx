import type { ElementType } from 'react'

const SPACE = {
  none: '0',
  xs: 'var(--space-xs)',
  sm: 'var(--space-sm)',
  md: 'var(--space-md)',
  lg: 'var(--space-lg)',
  xl: 'var(--space-xl)',
  xxl: 'var(--space-2xl)',
  header: 'var(--header-spacer)',
} as const

export type SpacerSize = keyof typeof SPACE

export interface SpacerProps {
  as?: ElementType
  size: SpacerSize
  axis?: 'x' | 'y'
  'data-part'?: string
}

/** Fixed spacer. */
export function Spacer({ as: Tag = 'div', size, axis = 'y', ...rest }: SpacerProps) {
  return (
    <Tag
      data-part={rest['data-part']}
      aria-hidden="true"
      style={axis === 'x' ? { width: SPACE[size], minWidth: SPACE[size], height: '1px' } : { height: SPACE[size], minHeight: SPACE[size] }}
    />
  )
}
