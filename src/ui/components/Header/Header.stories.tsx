import type { Meta, StoryObj } from '@storybook/react-vite'
import { Home, Layers3, ShoppingBag, Wrench } from 'lucide-react'
import { Header } from './Header'
import type { Item } from '../NavPanel/NavPanel'

const items: Item[] = [
  { id: 'about', title: 'О нас', to: '/about', icon: Home },
  { id: 'services', title: 'Услуги', to: '/services', icon: Wrench },
  { id: 'catalog', title: 'Прототипы и мерч', to: '/catalog', icon: ShoppingBag },
  { id: 'digital', title: 'Цифровые продукты', to: '/digital', icon: Layers3 },
]

const meta = {
  title: 'Components/Header',
  component: Header,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Header>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { items, brand: () => null },
  render: () => (
    <>
      <Header
        items={items}
        brand={({ hidden, logoHeight }) => (
          <a
            href="/"
            aria-label="На главную"
            style={{
              opacity: hidden ? 0 : 1,
              height: logoHeight,
              display: 'inline-flex',
              alignItems: 'center',
              fontWeight: 700,
              color: 'var(--color-ink)',
              textDecoration: 'none',
              pointerEvents: hidden ? 'none' : 'auto',
            }}
          >
            ONIX
          </a>
        )}
      />
      <div id="main-content" style={{ height: 1400, padding: 24, paddingTop: 120 }}>Scroll area</div>
    </>
  ),
}
