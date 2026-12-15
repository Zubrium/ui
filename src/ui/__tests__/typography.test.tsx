import { act, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { describe, expect, expectTypeOf, it } from 'vitest'
import { Heading, Text, type HeadingProps, type TextProps } from '@/ui/primitives'
import { Anchor, Position, Section, Stack } from '@/ui/layouts'

describe('Typography', () => {
  it('keeps semantic level independent of size and forwards props and refs', () => {
    const ref = createRef<HTMLHeadingElement>()
    render(<Heading as="h4" size="display" weight="bold" leading="tight" tracking="wide"
      wrap="balance" hyphenate measure="wide" ref={ref} lang="ru" data-testid="heading">
      Первая строка<br />Вторая строка
    </Heading>)
    const heading = screen.getByRole('heading', { level: 4 })
    expect(ref.current).toBe(heading)
    expect(heading).toHaveAttribute('data-size', 'display')
    expect(heading).toHaveAttribute('data-hyphenate', 'true')
    expect(heading).toHaveAttribute('lang', 'ru')
    expect(heading.querySelector('br')).toBeTruthy()
    expectTypeOf<HeadingProps<'h1'>['size']>().toEqualTypeOf<'sm' | 'md' | 'lg' | 'xl' | 'display' | undefined>()
    expectTypeOf<TextProps<'a'>['href']>().toEqualTypeOf<string | undefined>()
  })

  it('composes text roles with native semantics and explicit separators', () => {
    const ref = createRef<HTMLSpanElement>()
    render(<Section minHeight="viewport" headerOffset={64}>
      <Stack direction="column" gap="lg">
        <Text as="span" variant="label" ref={ref}>Каталог</Text>
        <Heading as="h1" size="sm">Обзор</Heading>
        <Text variant="lead">Описание</Text>
      </Stack>
    </Section>)
    expect(ref.current).toBe(screen.getByText('Каталог'))
    expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('data-size', 'sm')
    expect(screen.getByText('Описание')).toHaveAttribute('data-variant', 'lead')
    expect(screen.getByText('Обзор').closest('section')).toHaveStyle('--viewport-header-offset: 64px')
  })

  it('clips decorative layers and hydrates without browser-dependent markup', async () => {
    const tree = <Anchor isolate><Position position="absolute" inset="none" localLayer="background" clip
      pointerEvents="none" aria-hidden="true" inert><svg /></Position>
      <Position position="relative" localLayer="content"><Heading as="h1">Экран</Heading></Position>
    </Anchor>
    const host = document.createElement('div')
    host.innerHTML = renderToString(tree)
    document.body.append(host)
    expect(host.querySelector('[inert]')).toHaveStyle({ overflow: 'clip' })
    const errors: unknown[] = []
    let root: ReturnType<typeof hydrateRoot>
    await act(async () => { root = hydrateRoot(host, tree, { onRecoverableError: (error) => errors.push(error) }) })
    expect(errors).toEqual([])
    await act(async () => { root.unmount() })
    host.remove()
  })
})
