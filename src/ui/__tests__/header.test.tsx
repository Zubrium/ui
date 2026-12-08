import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Home, Layers3 } from 'lucide-react'
import { Header } from '@/ui/components/Header/Header'
import type { Item } from '@/ui/components/NavPanel/NavPanel'

const items: Item[] = [
  { id: 'home', title: 'Главная', to: '/', icon: Home },
  { id: 'catalog', title: 'Каталог', to: '/catalog', icon: Layers3 },
]

type MatchMediaMock = {
  matches: boolean
  media: string
  onchange: null
  addEventListener: ReturnType<typeof vi.fn>
  removeEventListener: ReturnType<typeof vi.fn>
  addListener: ReturnType<typeof vi.fn>
  removeListener: ReturnType<typeof vi.fn>
  dispatchEvent: ReturnType<typeof vi.fn>
}

function installMatchMedia(config: { mobile?: boolean; compact?: boolean }) {
  const listeners = new Map<string, Set<() => void>>()
  const state = {
    '(max-width: 768px)': config.mobile ?? false,
    '(max-width: 1024px)': config.compact ?? false,
  }

  const factory = vi.fn().mockImplementation((query: string): MatchMediaMock => {
    const set = listeners.get(query) ?? new Set<() => void>()
    listeners.set(query, set)
    return {
      matches: state[query as keyof typeof state] ?? false,
      media: query,
      onchange: null,
      addEventListener: vi.fn((_event: string, cb: () => void) => set.add(cb)),
      removeEventListener: vi.fn((_event: string, cb: () => void) => set.delete(cb)),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }
  })

  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: factory })

  return {
    set(query: '(max-width: 768px)' | '(max-width: 1024px)', value: boolean) {
      state[query] = value
      for (const cb of listeners.get(query) ?? []) cb()
    },
  }
}

function setScrollY(value: number) {
  Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value })
}

describe('Header', () => {
  beforeEach(() => {
    setScrollY(0)
    installMatchMedia({ mobile: false, compact: false })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders brand, nav items and marks active route', () => {
    render(
      <MemoryRouter initialEntries={['/catalog']}>
        <Header
          items={items}
          brand={({ hidden }) => <div data-testid="brand" data-hidden={hidden}>Brand</div>}
        />
      </MemoryRouter>,
    )

    expect(screen.getByTestId('brand')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Каталог' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Перейти к содержимому' })).toHaveAttribute('href', '#main-content')
  })

  it('collapses on scroll and hides theme toggle action', () => {
    const onCollapseChange = vi.fn()
    render(
      <MemoryRouter initialEntries={['/']}>
        <Header
          items={items}
          onCollapseChange={onCollapseChange}
          brand={({ hidden }) => <div data-testid="brand" data-hidden={hidden}>Brand</div>}
        />
      </MemoryRouter>,
    )

    const getSlot = () => document.querySelector('[data-part="themeToggleSlot"]') as HTMLElement
    expect(getSlot()).toHaveAttribute('data-state', 'visible')

    act(() => {
      setScrollY(100)
      window.dispatchEvent(new Event('scroll'))
    })

    expect(onCollapseChange).toHaveBeenCalledWith(true)
    expect(getSlot()).toHaveAttribute('data-state', 'hidden')
  })

  it('closes mobile menu on Escape and returns focus to menu button', async () => {
    installMatchMedia({ mobile: true, compact: true })
    render(
      <MemoryRouter initialEntries={['/']}>
        <main id="main-content"><button type="button">content</button></main>
        <Header items={items} brand={() => <div>Brand</div>} />
      </MemoryRouter>,
    )

    const toggle = screen.getByRole('button', { name: 'Открыть меню' })
    fireEvent.click(toggle)
    expect(screen.getByRole('button', { name: 'Закрыть меню' })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(screen.getByRole('button', { name: 'Открыть меню' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Открыть меню' })).toHaveFocus()
  })

  it('closes mobile menu on outside pointer down', () => {
    installMatchMedia({ mobile: true, compact: true })
    render(
      <MemoryRouter initialEntries={['/']}>
        <div data-testid="outside">outside</div>
        <Header items={items} brand={() => <div>Brand</div>} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Открыть меню' }))
    expect(screen.getByRole('button', { name: 'Закрыть меню' })).toBeInTheDocument()

    fireEvent.pointerDown(screen.getByTestId('outside'))

    expect(screen.getByRole('button', { name: 'Открыть меню' })).toBeInTheDocument()
  })
})
