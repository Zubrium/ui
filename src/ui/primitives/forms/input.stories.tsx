import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '@/ui/layouts'
import { Input } from './input'
import { Label } from './label'

const meta = {
  title: 'Primitives/Forms/Input',
  component: Input,
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}><Stack direction="column" gap="md">
      <Stack direction="column" gap="sm">
        <Label htmlFor="story-email">Email</Label>
        <Input id="story-email" type="email" placeholder="name@example.com" />
      </Stack>
      <Stack direction="column" gap="sm">
        <Label htmlFor="story-name">Имя</Label>
        <Input id="story-name" placeholder="Иван" />
      </Stack>
    </Stack></div>
  ),
}
