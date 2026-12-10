import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input } from './input'
import { Label } from './label'

const meta = { title: 'Primitives/Forms/Label', component: Label } satisfies Meta<typeof Label>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="grid max-w-sm gap-2">
      <Label htmlFor="label-project">Название проекта</Label>
      <Input id="label-project" />
    </div>
  ),
}
