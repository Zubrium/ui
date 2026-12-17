import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../primitives/actions/button'
import { Menu } from './index'
const { Trigger: DropdownMenuTrigger, Content: DropdownMenuContent, Group: DropdownMenuGroup, Item: DropdownMenuItem, Label: DropdownMenuLabel, CheckboxItem: DropdownMenuCheckboxItem, RadioGroup: DropdownMenuRadioGroup, RadioItem: DropdownMenuRadioItem, Separator: DropdownMenuSeparator } = Menu

function DropdownDemo() {
  const [showStatus, setShowStatus] = useState(true)
  const [showDetails, setShowDetails] = useState(true)
  const [theme, setTheme] = useState('light')
  return (
    <Menu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Открыть меню</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Вид</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked={showStatus} onCheckedChange={setShowStatus}>
            Показывать статус
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={showDetails} onCheckedChange={setShowDetails}>
            Показывать детали
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Тема</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
            <DropdownMenuRadioItem value="light">Светлая</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark">Тёмная</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Редактировать</DropdownMenuItem>
        <DropdownMenuItem variant="destructive">Удалить</DropdownMenuItem>
      </DropdownMenuContent>
    </Menu>
  )
}

const meta = {
  title: 'Components/Menu',
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => <DropdownDemo />,
}
