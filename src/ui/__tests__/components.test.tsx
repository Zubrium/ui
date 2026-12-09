import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { NavPanel, ThemeToggle, getNavPanelPresetSizes } from '@/index'
import { Home, Layers3 } from 'lucide-react'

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
        <NavPanel items={items} activeId="catalog" preset="compact" collapsed open onToggle={onToggle} onNavigate={onNavigate} />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть меню' }))
    expect(onToggle).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link', { name: 'Каталог' }))
    expect(onNavigate).toHaveBeenCalled()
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
