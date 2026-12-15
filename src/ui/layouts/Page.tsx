import type { ElementType } from 'react'
import type { LayoutProps } from './polymorphic'
import { Container, type ContainerProps } from './Container'

type PageOptions = { title?: string; centered?: boolean; titleSize?: 'lg' | 'xl' | '2xl' }
export type PageProps<C extends ElementType = 'main'> = LayoutProps<C, PageOptions>

export function Page<C extends ElementType = 'main'>({
  as, title, centered = false, titleSize = 'lg', children, ...props
}: PageProps<C>) {
  return <Container<ElementType> as={as ?? 'main'} id="main-content" size="page" gutter="page" {...props as ContainerProps<ElementType>}>
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: centered ? 'center' : undefined,
      justifyContent: centered ? 'center' : undefined, gap: 'var(--space-lg)',
      paddingBlock: centered ? 0 : 'var(--space-xl)', minHeight: centered ? '100%' : undefined,
      textAlign: centered ? 'center' : undefined, flex: 1,
    }}>
      {title && <h1 style={{
        margin: 0, fontWeight: 'var(--weight-page)', letterSpacing: 'var(--tracking-page)',
        lineHeight: 'var(--leading-heading)', fontSize: `var(--type-heading-${titleSize})`,
        overflowWrap: 'anywhere',
      }}>{title}</h1>}
      {children}
    </div>
  </Container>
}
