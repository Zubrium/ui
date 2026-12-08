import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { Home, Layers3 } from 'lucide-react'
import { NavPanel, type Item } from '@/ui/components/NavPanel/NavPanel'

const items: Item[] = [
  { id: 'home', title: 'Главная', to: '/', icon: Home },
  { id: 'catalog', title: 'Каталог', to: '/catalog', icon: Layers3, disabled: true },
]

describe('NavPanel', () => {
  it('renders skip link and disabled item state', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <NavPanel
          items={items}
          preset="desktop"
          skipLink={{ targetId: 'main-content', label: 'К содержимому' }}
        />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'К содержимому' })).toHaveAttribute('href', '#main-content')
    const disabled = screen.getByRole('link', { name: 'Каталог' })
    expect(disabled).toHaveAttribute('aria-disabled', 'true')
    expect(disabled).toHaveAttribute('tabindex', '-1')
  })

  it('renders stacked mobile open state with menu id and hides items when collapsed closed', () => {
    const { rerender } = render(
      <MemoryRouter initialEntries={['/']}>
        <NavPanel items={items} preset="mobile" collapsed open stacked navigationId="primary-nav" />
      </MemoryRouter>,
    )

    expect(document.getElementById('primary-nav-menu')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Закрыть меню' })).toHaveAttribute('aria-controls', 'primary-nav-menu')

    rerender(
      <MemoryRouter initialEntries={['/']}>
        <NavPanel items={items} preset="mobile" collapsed open={false} stacked navigationId="primary-nav" />
      </MemoryRouter>,
    )

    const menu = document.getElementById('primary-nav-menu')
    expect(menu).toHaveAttribute('aria-hidden', 'true')
  })

  it('calls onHoverChange for hoverable items', () => {
    const onHoverChange = vi.fn()
    render(
      <MemoryRouter initialEntries={['/']}>
        <NavPanel items={items} preset="desktop" onHoverChange={onHoverChange} />
      </MemoryRouter>,
    )

    fireEvent.mouseEnter(screen.getByRole('link', { name: 'Главная' }))
    expect(onHoverChange).toHaveBeenCalledWith('home')
    fireEvent.mouseLeave(screen.getByRole('link', { name: 'Главная' }))
    expect(onHoverChange).toHaveBeenCalledWith(null)
  })
})
