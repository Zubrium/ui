import { act, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { describe, expect, expectTypeOf, it } from 'vitest'
import { Hero, type HeroProps } from '@/ui/layouts'

describe('Hero', () => {
  it('exposes typed layouts and polymorphic HTML attributes', () => {
    expectTypeOf<HeroProps<'a'>['layout']>().toEqualTypeOf<'split' | 'background' | undefined>()
    expectTypeOf<HeroProps<'a'>['href']>().toEqualTypeOf<string | undefined>()
  })

  it('renders semantic slots, a single heading and an inert illustration', () => {
    const ref = createRef<HTMLElement>()
    render(<Hero as="article" ref={ref} aria-label="Обзор" data-testid="hero"
      title={<>Первый<br />экран</>} eyebrow="Платформа" description="Описание"
      actions={<button>Начать</button>} illustration={<button>Декор</button>}
      caption="Подпись" navigation={<a href="#next">Далее</a>} navigationLabel="Разделы"
      layout="background" height="viewport" headerOffset={72} />)
    const hero = screen.getByRole('article', { name: 'Обзор' })
    expect(ref.current).toBe(hero)
    expect(hero.querySelectorAll('h1')).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Первыйэкран')
    expect(screen.getByRole('button', { name: 'Начать' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Декор' })).toBeNull()
    expect(hero.querySelector('.ui-hero-art')).toHaveAttribute('inert')
    expect(screen.getByRole('navigation', { name: 'Разделы' })).toContainElement(screen.getByRole('link', { name: 'Далее' }))
    expect(hero).toHaveAttribute('data-layout', 'background')
    expect(hero.style.getPropertyValue('--viewport-header-offset')).toBe('72px')
  })

  it('keeps optional slots absent', () => {
    const { container } = render(<Hero title="Заголовок" />)
    expect(container.querySelector('.ui-hero-art')).toBeNull()
    expect(screen.queryByRole('navigation')).toBeNull()
  })

  it('hydrates without changing the responsive markup', async () => {
    const tree = <Hero title={<>Длинный<br />заголовок</>} illustration={<svg />} layout="background"
      mobileOrder="content-first" collapseAt="lg" />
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
