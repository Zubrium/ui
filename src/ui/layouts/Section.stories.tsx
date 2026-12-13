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
      <h2 className="text-2xl font-semibold tracking-tight">Секция</h2>
      <p className="mt-2 text-muted-foreground">Ширина контейнера и отступы меняются вместе с экраном.</p>
    </Section>
  ),
}

export const Muted: Story = {
  render: () => (
    <Section tone="muted" paddingY="xl" size="md">
      <h2 className="text-2xl font-semibold tracking-tight">Дополнительная секция</h2>
    </Section>
  ),
}
