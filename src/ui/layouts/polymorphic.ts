import type { ComponentPropsWithRef, ElementType } from 'react'

type DataAttributes = { [key: `data-${string}`]: string | number | boolean | undefined }

/** React 19 forwards ref through props to the selected element. */
export type LayoutProps<C extends ElementType, Own> = Own & {
  as?: C
} & Omit<ComponentPropsWithRef<C>, keyof Own | 'as'> & DataAttributes
