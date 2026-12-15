import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createRef } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import { readFileSync } from 'node:fs'
import { BREAKPOINTS } from '@/styles/breakpoints'
import { Anchor, Container, Grid, Page, Position, Section, Split, Stack } from '@/ui/layouts'
import { Heading, Text } from '@/ui/primitives'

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
    expect(grid.className).toContain('ui-fixed-grid')
    expect(grid.style.gap).toBe('var(--space-lg)')
  })

  it('renders Split preset ratio', () => {
    render(<Split ratio="2/1" collapse="never"><div>L</div><div>R</div></Split>)
    const split = screen.getByText('L').parentElement as HTMLElement
    expect(split.style.getPropertyValue('--split-template')).toBe('minmax(0, 2fr) minmax(0, 1fr)')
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

describe('positioning and responsive layouts', () => {
  it('keeps CSS breakpoints aligned with the shared scale', () => {
    const css = readFileSync('src/styles/layouts.css', 'utf8')
    for (const [name, width] of Object.entries(BREAKPOINTS)) {
      expect(css).toContain(`@media (min-width: ${width})`)
      expect(css).toContain(`--layout-columns-${name}`)
    }
  })

  it('forwards semantic attributes, refs and user styles', () => {
    const ref = createRef<HTMLAnchorElement>()
    render(<Anchor as="section" isolate aria-label="Иллюстрация">
      <Position as="a" href="/details" ref={ref} position="absolute" localLayer="foreground"
        placement="block-end-inline-start" insetInlineStart="md" data-test="link"
        style={{ color: 'red' }}>Подробнее</Position>
    </Anchor>)
    expect(screen.getByRole('region', { name: 'Иллюстрация' }).style.isolation).toBe('isolate')
    expect(ref.current).toBe(screen.getByRole('link', { name: 'Подробнее' }))
    expect(ref.current?.style.zIndex).toBe('var(--local-layer-foreground)')
    expect(ref.current?.style.insetInlineStart).toBe('var(--space-md)')
    expect(ref.current?.style.color).toBe('red')
  })

  it('maps legacy and global layers and forwards HTML props on layouts', () => {
    render(<>
      <Position layer="overlay" data-testid="overlay" />
      <Position layer="modal" data-testid="modal" />
      <Position layer="toast" data-testid="toast" />
      <Stack as="nav" aria-label="Меню" direction={{ base: 'column', md: 'row' }} gap={{ base: 'sm', lg: 'xl' }} />
      <Grid columns={{ base: 1, sm: 2, lg: 3 }} data-testid="grid" />
      <Split ratio="3/2" collapse="lg" data-testid="split" />
      <Container as="article" title="Контейнер" />
      <Page id="custom-page" aria-label="Страница"><Stack direction="column"><Heading as="h1">Длинноеназвание</Heading><Text>Описание</Text></Stack></Page>
      <Section as="aside" aria-label="Раздел" />
    </>)
    expect(screen.getByTestId('overlay').style.zIndex).toBe(screen.getByTestId('modal').style.zIndex)
    expect(screen.getByTestId('toast').style.zIndex).toBe('var(--layer-toast)')
    expect(screen.getByRole('navigation').style.getPropertyValue('--layout-direction-md')).toBe('row')
    expect(screen.getByRole('navigation').style.getPropertyValue('--layout-gap-md')).toBe('var(--space-sm)')
    expect(screen.getByTestId('grid').style.getPropertyValue('--layout-columns-md')).toBe('2')
    expect(screen.getByTestId('split')).toHaveAttribute('data-collapse', 'lg')
    expect(screen.getByRole('article')).toHaveAttribute('title', 'Контейнер')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'custom-page')
    expect(screen.getByRole('complementary', { name: 'Раздел' })).toBeInTheDocument()
  })

  it('hydrates responsive layouts without mismatches', async () => {
    const tree = <Anchor isolate><Stack direction={{ base: 'column', md: 'row' }}>
      <Grid columns={{ base: 1, md: 2 }}><span>Первый</span><span>Второй</span></Grid>
      <Split ratio="2/1"><span>А</span><span>Б</span></Split>
    </Stack></Anchor>
    const host = document.createElement('div')
    host.innerHTML = renderToString(tree)
    document.body.append(host)
    const errors: unknown[] = []
    let root: ReturnType<typeof hydrateRoot>
    await act(async () => { root = hydrateRoot(host, tree, { onRecoverableError: (error) => errors.push(error) }) })
    expect(errors).toEqual([])
    await act(async () => { root.unmount() })
    host.remove()
  })
})
