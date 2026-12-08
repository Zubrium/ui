import type { Meta, StoryObj } from '@storybook/react-vite'
import { Section } from './Section'

const meta = {
  title: 'Layouts/Section',
  component: Section,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Section>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Section>
      <h2 style={{ margin: 0 }}>Секция</h2>
      <p>Стандартные отступы и контейнер.</p>
    </Section>
  ),
}

export const Muted: Story = {
  render: () => (
    <Section tone="muted" paddingY="xl" size="md">
      <h2 style={{ margin: 0 }}>Muted section</h2>
    </Section>
  ),
}
