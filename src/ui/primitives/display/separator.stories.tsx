import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '@/ui/layouts'
import { Separator } from './separator'

const meta = {
  title: 'Primitives/Display/Separator',
  component: Separator,
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}><Stack direction="column" gap="md">
      <span>До разделителя</span>
      <Separator />
      <span>После разделителя</span>
    </Stack></div>
  ),
}
