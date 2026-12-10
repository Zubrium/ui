import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../actions/button'
import { Input } from '../forms/input'
import { Label } from '../forms/label'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

const meta = { title: 'Primitives/Overlays/Popover', component: Popover } satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Настроить проект</PopoverTrigger>
      <PopoverContent align="start" aria-label="Настройки проекта" className="grid gap-2">
        <Label htmlFor="popover-project">Название проекта</Label>
        <Input id="popover-project" defaultValue="Светильник для студии" />
      </PopoverContent>
    </Popover>
  ),
}
