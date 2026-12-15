import type { Meta, StoryObj } from '@storybook/react-vite'
import { Anchor, Position } from '@zubrium/ui/layouts'
import landscape from '@/stories/fixtures/landscape-1280.jpeg'

const meta = { title: 'Layouts/Anchor', component: Anchor, parameters: { layout: 'padded' } } satisfies Meta<typeof Anchor>
export default meta
type Story = StoryObj<typeof meta>

export const Illustration: Story = {
  render: () => <Anchor isolate style={{ maxWidth: 560, overflow: 'hidden', borderRadius: 'var(--radius-panel)' }}>
    <img src={landscape} alt="Пейзаж" style={{ display: 'block', width: '100%' }} />
    <Position position="absolute" localLayer="decoration" placement="block-start-inline-end" insetInlineEnd="md" insetBlockStart="md"
      aria-hidden style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--color-accent)' }} />
    <Position position="absolute" localLayer="foreground" placement="block-end-inline-start" insetInlineStart="md" insetBlockEnd="md"
      style={{ background: 'var(--surface-overlay)', color: 'var(--color-text)', padding: 'var(--space-sm)', borderRadius: 'var(--radius-md)' }}>
      Горное озеро
    </Position>
  </Anchor>,
}

export const RTL: Story = {
  render: () => <Anchor isolate dir="rtl" style={{ height: 160, background: 'var(--surface-raised)' }}>
    <Position position="absolute" localLayer="content" placement="block-start-inline-start" insetInlineStart="md" insetBlockStart="md">Начало строки</Position>
    <Position position="absolute" localLayer="foreground" placement="block-end-inline-end" insetInlineEnd="md" insetBlockEnd="md">Конец строки</Position>
  </Anchor>,
}
