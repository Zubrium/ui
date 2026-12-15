import type { ElementType } from 'react'
import type { PolymorphicProps } from '@/lib/polymorphic'

export type LayoutProps<C extends ElementType, Own> = PolymorphicProps<C, Own>
