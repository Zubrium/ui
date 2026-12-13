import type { Meta, StoryObj } from '@storybook/react-vite'
import { ThemeToggle } from './ThemeToggle'

const meta = { title: 'Components/ThemeToggle', component: ThemeToggle,
  render: (args, { globals }) => <ThemeToggle key={globals.theme} {...args} initialTheme={globals.theme} />,
} satisfies Meta<typeof ThemeToggle>
export default meta
type Story = StoryObj<typeof meta>

export const Visible: Story = { args: { visible: true } }
export const Hidden: Story = { args: { visible: false } }
