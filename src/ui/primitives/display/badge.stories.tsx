import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '@/ui/layouts'
import { Badge } from './badge'

const meta = {
  title: 'Primitives/Display/Badge',
  component: Badge,
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Stack direction="row" gap="sm" wrap>
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="ghost">Ghost</Badge>
      <Badge variant="link">Link</Badge>
    </Stack>
  ),
}
