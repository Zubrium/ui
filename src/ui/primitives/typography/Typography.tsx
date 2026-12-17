import type { ElementType, ReactNode } from 'react'
import type { PolymorphicProps } from '@/lib/polymorphic'
import { formatTypography, type TypografOptions } from '@/lib/typograf'

export type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
export type HeadingSize = 'sm' | 'md' | 'lg' | 'xl' | 'display'
export type TypographyWeight = 'regular' | 'medium' | 'semibold' | 'bold'
export type TypographyLeading = 'tight' | 'heading' | 'body'
export type TypographyTracking = 'tight' | 'normal' | 'wide'
export type TypographyWrap = 'wrap' | 'balance' | 'pretty' | 'nowrap'
export type TypographyMeasure = 'none' | 'narrow' | 'wide'
export type TextVariant = 'body' | 'lead' | 'caption' | 'label' | 'overline' | 'quote' | 'code'
export type TextSize = 'sm' | 'md' | 'lg'

type TypeOptions = {
  weight?: TypographyWeight
  leading?: TypographyLeading
  tracking?: TypographyTracking
  wrap?: TypographyWrap
  hyphenate?: boolean
  measure?: TypographyMeasure
  color?: 'default' | 'muted' | 'inherit'
  lines?: 1 | 2 | 3 | 4 | 5
  typograf?: boolean | TypografOptions
}
type HeadingOptions = TypeOptions & { size?: HeadingSize }
type TextOptions = TypeOptions & { variant?: TextVariant; size?: TextSize }

export type HeadingProps<C extends HeadingLevel = 'h2'> = PolymorphicProps<C, HeadingOptions>
export type TextProps<C extends ElementType = 'p'> = PolymorphicProps<C, TextOptions>

function formatChildren(children: ReactNode, options: boolean | TypografOptions | undefined): ReactNode {
  if (!options) return children
  const format = (node: ReactNode): ReactNode => typeof node === 'string'
    ? formatTypography(node, typeof options === 'object' ? options : {})
    : Array.isArray(node) ? node.map(format) : node
  return format(children)
}

/** Semantic heading level is independent of its visual size. */
export function Heading<C extends HeadingLevel = 'h2'>({
  as, size = 'md', weight = 'semibold', leading = 'heading', tracking = 'tight',
  wrap = 'balance', hyphenate = false, measure = 'none', color = 'default', className,
  lines, typograf, children, ...props
}: HeadingProps<C>) {
  const Tag: ElementType = as ?? 'h2'
  return <Tag {...props} className={['ui-heading', className].filter(Boolean).join(' ')}
    data-size={size} data-weight={weight} data-leading={leading} data-tracking={tracking}
    data-wrap={wrap} data-hyphenate={hyphenate} data-measure={measure} data-color={color} data-lines={lines}>
    {formatChildren(children, typograf)}
  </Tag>
}

/** Text roles share the same type scale and wrapping controls as Heading. */
export function Text<C extends ElementType = 'p'>({
  as, variant = 'body', size, weight, leading = 'body', tracking = 'normal', wrap = 'wrap',
  hyphenate = false, measure = 'none', color = 'default', className, lines, typograf, children, ...props
}: TextProps<C>) {
  const Tag: ElementType = as ?? 'p'
  return <Tag {...props} className={['ui-text', className].filter(Boolean).join(' ')}
    data-variant={variant} data-size={size} data-weight={weight ?? (variant === 'label' ? 'medium' : 'regular')}
    data-leading={leading} data-tracking={tracking} data-wrap={wrap}
    data-hyphenate={hyphenate} data-measure={measure} data-color={color} data-lines={lines}>
    {formatChildren(children, typograf)}
  </Tag>
}
