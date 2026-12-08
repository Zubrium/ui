import type { Meta, StoryObj } from '@storybook/react-vite'
import { Footer } from './Footer'

const meta = { title: 'Components/Footer', component: Footer, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof Footer>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    brand: <strong style={{ fontSize: '1.25rem' }}>ONIX</strong>,
    description: <>Open-source системы<br />и прототипы</>,
    menuSections: [
      {
        ariaLabel: 'Навигация в подвале',
        links: [
          { label: 'О нас', href: '/about' },
          { label: 'Услуги', href: '/services' },
          { label: 'Прототипы и мерч', href: '/catalog' },
          { label: 'Цифровые продукты', href: '/digital' },
        ],
      },
    ],
    infoLinks: [
      { label: 'Политика конфиденциальности', href: '/privacy' },
      { label: 'Согласие на обработку данных', href: '/personal-data' },
    ],
    action: { label: 'Написать в Telegram', href: 'https://t.me/doc_up' },
    copyright: 'ONIX · Цифровые продукты и светильники',
    secondary: <a href="https://t.me/doc_up">@doc_up</a>,
  },
}
