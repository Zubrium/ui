import type { ElementType } from 'react'
import type { LayoutProps } from './polymorphic'
import { Badge } from '@/ui/primitives/display/badge'

export type PageIntroLayout = 'auto' | 'horizontal' | 'vertical'
type PageIntroOptions = { eyebrow?: string; title: string; description: string; layout?: PageIntroLayout }
export type PageIntroProps<C extends ElementType = 'header'> = LayoutProps<C, PageIntroOptions>

export function PageIntro<C extends ElementType = 'header'>({
  as, eyebrow, title, description, layout = 'auto', className, ...props
}: PageIntroProps<C>) {
  const Tag: ElementType = as ?? 'header'
  return <Tag data-part="intro" {...props} data-layout={layout}
    className={['ui-page-intro', className].filter(Boolean).join(' ')}>
    <div data-part="intro-content">
      <div data-part="heading">
        {eyebrow && <Badge variant="outline">{eyebrow}</Badge>}
        <h1>{title}</h1>
      </div>
      <p>{description}</p>
    </div>
  </Tag>
}
