import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Container, Grid, Page, Section, Split, Stack } from '@/ui/layouts'

describe('layouts', () => {
  it('renders Section with standardized tone and padding', () => {
    render(<Section data-part="section" tone="muted" paddingY="sm">Content</Section>)
    const section = screen.getByText('Content').closest('[data-part="section"]') as HTMLElement
    expect(section).toBeTruthy()
    expect(section.style.paddingBlock).toBe('var(--space-lg)')
    expect(section.style.background).toBe('var(--surface-raised)')
  })

  it('renders Grid preset columns', () => {
    render(<Grid columns={3} gap="lg"><div>A</div><div>B</div></Grid>)
    const grid = screen.getByText('A').parentElement as HTMLElement
    expect(grid.style.display).toBe('grid')
    expect(grid.style.gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))')
    expect(grid.style.gap).toBe('var(--space-lg)')
  })

  it('renders Split preset ratio', () => {
    render(<Split ratio="2/1" collapse="never"><div>L</div><div>R</div></Split>)
    const split = screen.getByText('L').parentElement as HTMLElement
    expect(split.style.gridTemplateColumns).toBe('minmax(0, 2fr) minmax(0, 1fr)')
  })

  it('renders Page shell', () => {
    render(<Page title="Hello"><p>Body</p></Page>)
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content')
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
  })

  it('renders Container and Stack', () => {
    render(<Container data-part="c" size="sm" gutter="sm"><Stack data-part="s" gap="md" align="center"><span>1</span></Stack></Container>)
    const outer = screen.getByText('1').closest('[data-part="c"]') as HTMLElement
    expect(outer.style.paddingInline).toBe('var(--space-md)')
  })
})
