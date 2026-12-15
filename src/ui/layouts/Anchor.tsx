import type { ElementType } from 'react'
import type { LayoutProps } from './polymorphic'

type AnchorOptions = { isolate?: boolean; clip?: boolean }
export type AnchorProps<C extends ElementType = 'div'> = LayoutProps<C, AnchorOptions>

/** A containing block for positioned children. Isolation is opt-in. */
export function Anchor<C extends ElementType = 'div'>({
  as, isolate = false, clip = false, style, ...props
}: AnchorProps<C>) {
  const Tag: ElementType = as ?? 'div'
  return <Tag {...props} style={{ position: 'relative', ...(isolate && { isolation: 'isolate' }), ...(clip && { overflow: 'clip' }), ...style }} />
}
