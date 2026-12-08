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

export interface SplitProps {
  as?: ElementType
  ratio?: '1/1' | '1/2' | '2/1' | '2/3' | '3/2'
  collapse?: 'md' | 'lg' | 'never'
  gap?: Space
  align?: 'start' | 'center' | 'end' | 'stretch'
  'data-part'?: string
  children?: ReactNode
}

const RATIO: Record<NonNullable<SplitProps['ratio']>, string> = {
  '1/1': 'minmax(0, 1fr) minmax(0, 1fr)',
  '1/2': 'minmax(0, 1fr) minmax(0, 2fr)',
  '2/1': 'minmax(0, 2fr) minmax(0, 1fr)',
  '2/3': 'minmax(0, 2fr) minmax(0, 3fr)',
  '3/2': 'minmax(0, 3fr) minmax(0, 2fr)',
}
const COLLAPSE = { md: '20rem', lg: '28rem', never: '0px' } as const
const ALIGN = { start: 'start', center: 'center', end: 'end', stretch: 'stretch' } as const

/** Standard two-column split. */
export function Split({ as: Tag = 'div', ratio = '1/1', collapse = 'md', gap = 'lg', align = 'start', children, ...rest }: SplitProps) {
  const columns = collapse === 'never'
    ? RATIO[ratio]
    : `repeat(auto-fit, minmax(min(${COLLAPSE[collapse]}, 100%), 1fr))`
  const style: CSSProperties = { display: 'grid', gridTemplateColumns: columns, gap: SPACE[gap], alignItems: ALIGN[align] }
  return <Tag data-part={rest['data-part']} style={style}>{children}</Tag>
}
