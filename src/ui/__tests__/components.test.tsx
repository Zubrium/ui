import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { ColorSwatchList, Navigation, ThemeToggle, getNavPanelPresetSizes } from '@/index'
import { Home, Layers3 } from 'lucide-react'
const SidebarMenuSkeleton = Navigation.MenuSkeleton

const items = [
  { id: 'home', title: 'Главная', to: '/', icon: Home },
  { id: 'catalog', title: 'Каталог', to: '/catalog', icon: Layers3 },
]

describe('components', () => {
  it('returns preset sizes from tokens/metrics', () => {
    expect(getNavPanelPresetSizes('desktop').itemSize).toBe(56)
    expect(getNavPanelPresetSizes('compact').burgerSize).toBe(58)
    expect(getNavPanelPresetSizes('mobile').gutter).toBe(24)
  })

  it('renders NavPanel and handles toggle/navigation', () => {
    const onToggle = vi.fn()
    const onNavigate = vi.fn()
    render(
      <MemoryRouter initialEntries={['/catalog']}>
        <Navigation items={items} activeId="catalog" preset="compact" collapsed open onToggle={onToggle} onNavigate={onNavigate} />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть меню' }))
    expect(onToggle).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link', { name: 'Каталог' }))
    expect(onNavigate).toHaveBeenCalled()
  })


  it('renders the same initial Sidebar placeholder markup each time', () => {
    const renders = Array.from({ length: 5 }, () => renderToStaticMarkup(<SidebarMenuSkeleton showIcon />))
    expect(new Set(renders).size).toBe(1)
  })

  it('distinguishes swatches of the same color with different alpha values', () => {
    // eslint-disable-next-line onix-ui/no-hardcoded-colors -- hex values are the input under test
    const [shortHex, expandedHex, opaqueHex] = ['#f008', '#ff000088', '#ff0000ff']
    const onSelect = vi.fn()
    render(<ColorSwatchList colors={[shortHex, opaqueHex]} value={expandedHex} onSelect={onSelect} />)

    const translucent = screen.getByRole('button', { name: `Цвет ${shortHex}` })
    const opaque = screen.getByRole('button', { name: `Цвет ${opaqueHex}` })
    expect(opaque).toHaveAttribute('aria-pressed', 'false')
    expect(translucent).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(translucent)
    expect(onSelect).toHaveBeenCalledWith(expandedHex)
  })

  it('toggles theme button state', () => {
    document.documentElement.removeAttribute('data-theme')
    localStorage.clear()
    render(<ThemeToggle visible />)
    const btn = screen.getByRole('button')
    fireEvent.click(btn)
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })
})
