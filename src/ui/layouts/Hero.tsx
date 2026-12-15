import type { CSSProperties, ElementType, ReactNode } from 'react'
import { Anchor, type AnchorProps } from './Anchor'
import { PageIntro } from './PageIntro'
import { Position } from './Position'
import type { LayoutProps } from './polymorphic'

export type HeroLayout = 'split' | 'background'
export type HeroBreakpoint = 'sm' | 'md' | 'lg'
export type HeroMobileOrder = 'illustration-first' | 'content-first'
export type HeroOverlay = 'none' | 'soft' | 'strong'

type HeroOptions = {
  title: ReactNode
  eyebrow?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  illustration?: ReactNode
  caption?: ReactNode
  navigation?: ReactNode
  navigationLabel?: string
  layout?: HeroLayout
  illustrationSide?: 'start' | 'end'
  ratio?: 'balanced' | 'copy-wide' | 'art-wide'
  align?: 'start' | 'center' | 'end'
  collapseAt?: HeroBreakpoint
  mobileOrder?: HeroMobileOrder
  illustrationSize?: 'sm' | 'md' | 'lg' | 'full'
  height?: 'content' | 'viewport'
  headerOffset?: 'none' | 'header' | number
  overlay?: HeroOverlay
  titleWidth?: 'normal' | 'wide' | 'none'
  hyphenate?: boolean
}

export type HeroProps<C extends ElementType = 'section'> = LayoutProps<C, HeroOptions>

/** A responsive page introduction with an optional, non-interactive illustration. */
export function Hero<C extends ElementType = 'section'>({
  as, title, eyebrow, description, actions, illustration, caption, navigation, navigationLabel,
  layout = 'split', illustrationSide = 'end', ratio = 'balanced', align = 'center',
  collapseAt = 'md', mobileOrder = 'illustration-first', illustrationSize = 'md',
  height = 'content', headerOffset = 'none', overlay = 'soft', titleWidth = 'wide',
  hyphenate = false, className, style, ...props
}: HeroProps<C>) {
  const offsetStyle = typeof headerOffset === 'number'
    ? { '--hero-header-offset': `${Math.max(0, headerOffset)}px` } as CSSProperties
    : undefined

  return <Anchor<ElementType> as={as ?? 'section'} isolate {...props as AnchorProps<ElementType>}
    className={['ui-hero', className].filter(Boolean).join(' ')}
    data-layout={layout} data-side={illustrationSide} data-ratio={ratio}
    data-align={align} data-collapse={collapseAt} data-order={mobileOrder}
    data-art-size={illustrationSize} data-height={height} data-offset={typeof headerOffset === 'number' ? 'custom' : headerOffset}
    data-overlay={overlay} data-has-art={illustration != null ? 'true' : 'false'}
    style={{ ...offsetStyle, ...style }}>
    <div className="ui-hero-stage">
      {illustration != null && <Position position="relative" localLayer="background"
        className="ui-hero-art" pointerEvents="none" aria-hidden="true" inert>
        <div className="ui-hero-art-content">{illustration}</div>
      </Position>}
      <Position position="relative" localLayer="content" className="ui-hero-copy">
        <PageIntro as="div" layout="vertical" divider={false} titleSize="display" descriptionSize="compact"
          titleWidth={titleWidth} hyphenate={hyphenate} eyebrow={eyebrow} title={title} description={description} />
        {actions != null && <div className="ui-hero-actions">{actions}</div>}
      </Position>
    </div>
    {(caption != null || navigation != null) && <div className="ui-hero-footer">
      {caption != null && <div className="ui-hero-caption">{caption}</div>}
      {navigation != null && <nav aria-label={navigationLabel ?? 'Hero navigation'}>{navigation}</nav>}
    </div>}
  </Anchor>
}
