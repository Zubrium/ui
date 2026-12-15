import type { ElementType } from 'react'
import type { LayoutProps } from './polymorphic'
import { isResponsive, responsiveStyle, type Responsive } from './responsive'
import { SPACE } from './spacing'

export type Space = keyof typeof SPACE
export type StackDirection = 'row' | 'row-reverse' | 'column' | 'column-reverse'
type StackOptions = {
  direction?: Responsive<StackDirection>
  gap?: Responsive<Space>
  align?: 'start' | 'center' | 'end' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'between' | 'around'
  padding?: Space
  wrap?: boolean
}
export type StackProps<C extends ElementType = 'div'> = LayoutProps<C, StackOptions>

const ALIGN = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch' } as const
const JUSTIFY = { start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between', around: 'space-around' } as const

export function Stack<C extends ElementType = 'div'>({
  as, direction = 'row', gap = 'none', align = 'stretch', justify = 'start',
  padding = 'none', wrap = false, style, className, ...props
}: StackProps<C>) {
  const Tag: ElementType = as ?? 'div'
  const responsive = isResponsive(direction) || isResponsive(gap)
  return <Tag {...props} className={[responsive && 'ui-responsive-stack', className].filter(Boolean).join(' ') || undefined} style={{
    display: 'flex',
    ...(responsive ? {
      ...responsiveStyle('direction', direction, String),
      ...responsiveStyle('gap', gap, (value) => SPACE[value]),
    } : { flexDirection: direction as StackDirection, gap: SPACE[gap as Space] }),
    alignItems: ALIGN[align], justifyContent: JUSTIFY[justify], padding: SPACE[padding],
    flexWrap: wrap ? 'wrap' : undefined, ...style,
  }} />
}
