import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Menu } from './index'
const { Trigger: ContextMenuTrigger, Content: ContextMenuContent, Group: ContextMenuGroup, Item: ContextMenuItem, Label: ContextMenuLabel, CheckboxItem: ContextMenuCheckboxItem, RadioGroup: ContextMenuRadioGroup, RadioItem: ContextMenuRadioItem, Separator: ContextMenuSeparator, Shortcut: ContextMenuShortcut, Sub: ContextMenuSub, SubContent: ContextMenuSubContent, SubTrigger: ContextMenuSubTrigger } = Menu

const meta = {
  title: 'Components/Menu',
  component: Menu,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Menu>

export default meta
type Story = StoryObj<typeof meta>

export const Context: Story = {
  render: function Demo() {
    const [showBookmarks, setShowBookmarks] = useState(true)
    const [showUrls, setShowUrls] = useState(false)
    const [person, setPerson] = useState('pedro')
    return (
      <Menu mode="context">
        <ContextMenuTrigger className="flex h-[180px] w-[min(320px,calc(100vw-2rem))] max-w-full items-center justify-center rounded-xl border border-dashed border-input bg-card text-sm text-muted-foreground">
          Правый клик или Shift + F10
        </ContextMenuTrigger>
        <ContextMenuContent className="w-56">
          <ContextMenuGroup>
            <ContextMenuLabel inset>Навигация</ContextMenuLabel>
            <ContextMenuItem inset>Назад <ContextMenuShortcut>⌘[</ContextMenuShortcut></ContextMenuItem>
            <ContextMenuItem inset disabled>Вперёд <ContextMenuShortcut>⌘]</ContextMenuShortcut></ContextMenuItem>
            <ContextMenuItem inset>Обновить <ContextMenuShortcut>⌘R</ContextMenuShortcut></ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuCheckboxItem checked={showBookmarks} onCheckedChange={(v) => setShowBookmarks(!!v)} inset>
              Показывать закладки
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem checked={showUrls} onCheckedChange={(v) => setShowUrls(!!v)} inset>
              Показывать полные URL
            </ContextMenuCheckboxItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuLabel inset>Люди</ContextMenuLabel>
            <ContextMenuRadioGroup value={person} onValueChange={setPerson}>
              <ContextMenuRadioItem value="pedro">Педро</ContextMenuRadioItem>
              <ContextMenuRadioItem value="colm">Колм</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuSub>
            <ContextMenuSubTrigger inset>Ещё инструменты</ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-44">
              <ContextMenuItem>Сохранить страницу…</ContextMenuItem>
              <ContextMenuItem>Создать ярлык…</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem>Инструменты разработчика</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </Menu>
    )
  },
}
