import type { ElementType } from 'react'
import type { PolymorphicProps } from '@/lib/polymorphic'

export type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
export type HeadingSize = 'sm' | 'md' | 'lg' | 'xl' | 'display'
export type TypographyWeight = 'regular' | 'medium' | 'semibold' | 'bold'
export type TypographyLeading = 'tight' | 'heading' | 'body'
export type TypographyTracking = 'tight' | 'normal' | 'wide'
export type TypographyWrap = 'wrap' | 'balance' | 'pretty' | 'nowrap'
export type TypographyMeasure = 'none' | 'narrow' | 'wide'
export type TextVariant = 'body' | 'lead' | 'caption' | 'label'

type TypeOptions = {
  weight?: TypographyWeight
  leading?: TypographyLeading
  tracking?: TypographyTracking
  wrap?: TypographyWrap
  hyphenate?: boolean
  measure?: TypographyMeasure
  color?: 'default' | 'muted' | 'inherit'
}
type HeadingOptions = TypeOptions & { size?: HeadingSize }
type TextOptions = TypeOptions & { variant?: TextVariant }

export type HeadingProps<C extends HeadingLevel = 'h2'> = PolymorphicProps<C, HeadingOptions>
export type TextProps<C extends ElementType = 'p'> = PolymorphicProps<C, TextOptions>

/** Semantic heading level is independent of its visual size. */
export function Heading<C extends HeadingLevel = 'h2'>({
  as, size = 'md', weight = 'semibold', leading = 'heading', tracking = 'tight',
  wrap = 'balance', hyphenate = false, measure = 'none', color = 'default', className, ...props
}: HeadingProps<C>) {
  const Tag: ElementType = as ?? 'h2'
  return <Tag {...props} className={['ui-heading', className].filter(Boolean).join(' ')}
    data-size={size} data-weight={weight} data-leading={leading} data-tracking={tracking}
    data-wrap={wrap} data-hyphenate={hyphenate} data-measure={measure} data-color={color} />
}

/** Text roles share the same type scale and wrapping controls as Heading. */
export function Text<C extends ElementType = 'p'>({
  as, variant = 'body', weight, leading = 'body', tracking = 'normal', wrap = 'wrap',
  hyphenate = false, measure = 'none', color = 'default', className, ...props
}: TextProps<C>) {
  const Tag: ElementType = as ?? 'p'
  return <Tag {...props} className={['ui-text', className].filter(Boolean).join(' ')}
    data-variant={variant} data-weight={weight ?? (variant === 'label' ? 'medium' : 'regular')}
    data-leading={leading} data-tracking={tracking} data-wrap={wrap}
    data-hyphenate={hyphenate} data-measure={measure} data-color={color} />
}
