import type { ElementType, ReactNode } from 'react'
import type { LayoutProps } from './polymorphic'
import { Badge } from '@/ui/primitives/display/badge'

export type PageIntroLayout = 'auto' | 'horizontal' | 'vertical'
export type PageIntroTitleWidth = 'normal' | 'wide' | 'none'
type PageIntroOptions = {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  layout?: PageIntroLayout
  divider?: boolean
  titleSize?: 'default' | 'display'
  descriptionSize?: 'default' | 'compact'
  titleWidth?: PageIntroTitleWidth
  hyphenate?: boolean
}
export type PageIntroProps<C extends ElementType = 'header'> = LayoutProps<C, PageIntroOptions>

export function PageIntro<C extends ElementType = 'header'>({
  as, eyebrow, title, description, layout = 'auto', divider = true, titleSize = 'default',
  descriptionSize = 'default', titleWidth = 'normal', hyphenate = true, className, ...props
}: PageIntroProps<C>) {
  const Tag: ElementType = as ?? 'header'
  return <Tag data-part="intro" {...props} data-layout={layout} data-divider={divider}
    data-title-size={titleSize} data-description-size={descriptionSize} data-title-width={titleWidth}
    data-hyphenate={hyphenate}
    className={['ui-page-intro', className].filter(Boolean).join(' ')}>
    <div data-part="intro-content">
      <div data-part="heading">
        {eyebrow != null && <Badge variant="outline">{eyebrow}</Badge>}
        <h1>{title}</h1>
      </div>
      {description != null && <div data-part="description">
        {typeof description === 'string' || typeof description === 'number' ? <p>{description}</p> : description}
      </div>}
    </div>
  </Tag>
}
