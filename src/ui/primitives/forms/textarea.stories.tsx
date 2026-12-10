import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '@/ui/layouts'
import { Label } from './label'
import { Textarea } from './textarea'

const meta = {
  title: 'Primitives/Forms/Textarea',
  component: Textarea,
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: 'Textarea',
  render: () => (
    <div style={{ maxWidth: 480 }}><Stack direction="column" gap="sm">
      <Label htmlFor="message">Комментарий</Label>
      <Textarea id="message" placeholder="Опишите задачу или вопрос" />
    </Stack></div>
  ),
}
