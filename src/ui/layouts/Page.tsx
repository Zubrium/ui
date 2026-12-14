import type { ReactNode } from 'react'
import { Container } from './Container'

export interface PageProps {
  title?: string
  centered?: boolean
  'data-part'?: string
  titleSize?: 'lg' | 'xl' | '2xl'
  children?: ReactNode
}

/** Standard page shell. */
export function Page({ title, centered = false, titleSize = 'lg', children, ...rest }: PageProps) {
  return (
    <Container as="main" id="main-content" size="page" gutter="page" data-part={rest['data-part']}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: centered ? 'center' : undefined,
          justifyContent: centered ? 'center' : undefined,
          gap: 'var(--space-lg)',
          paddingBlock: centered ? 0 : 'var(--space-xl)',
          minHeight: centered ? '100%' : undefined,
          textAlign: centered ? 'center' : undefined,
          flex: 1,
        }}
      >
        {title ? (
          <h1
            style={{
              margin: 0,
              fontWeight: 'var(--weight-page)',
              letterSpacing: 'var(--tracking-page)',
              lineHeight: 'var(--leading-heading)',
              fontSize: `var(--type-heading-${titleSize})`,
            }}
          >
            {title}
          </h1>
        ) : null}
        {children}
      </div>
    </Container>
  )
}
