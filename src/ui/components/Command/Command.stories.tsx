import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'
import { Calculator, Calendar, CreditCard, Settings, Smile, User } from '@/ui/icons'
import { Command } from './index'
import { Button } from '@/ui/primitives/actions/button'

const { Dialog: CommandDialog, Empty: CommandEmpty, Group: CommandGroup, Input: CommandInput, Item: CommandItem, List: CommandList, Separator: CommandSeparator, Shortcut: CommandShortcut } = Command

const meta = {
  title: 'Components/Command',
  component: Command,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Command>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Command className="w-[min(420px,calc(100vw-2rem))]">
      <CommandInput aria-label="Поиск команд" placeholder="Введите команду или поиск..." />
      <CommandList>
        <CommandEmpty>Ничего не найдено.</CommandEmpty>
        <CommandGroup heading="Предложения">
          <CommandItem><Calendar />Календарь</CommandItem>
          <CommandItem><Smile />Поиск эмодзи</CommandItem>
          <CommandItem disabled><Calculator />Калькулятор (disabled)</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Настройки">
          <CommandItem><User />Профиль<CommandShortcut>⌘P</CommandShortcut></CommandItem>
          <CommandItem><CreditCard />Биллинг<CommandShortcut>⌘B</CommandShortcut></CommandItem>
          <CommandItem><Settings />Настройки<CommandShortcut>⌘S</CommandShortcut></CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
}

export const CommandPaletteDialog: Story = {
  render: function DialogDemo() {
    const [open, setOpen] = useState(false)
    useEffect(() => {
      const down = (e: KeyboardEvent) => {
        if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
          e.preventDefault()
          setOpen((o) => !o)
        }
      }
      document.addEventListener('keydown', down)
      return () => document.removeEventListener('keydown', down)
    }, [])
    return (
      <div className="flex flex-col items-center gap-3">
        <p className="text-sm text-muted-foreground">Нажмите <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs">⌘K</kbd> или кнопку</p>
        <Button variant="outline" onClick={() => setOpen(true)}>Открыть палитру</Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <CommandInput aria-label="Поиск действий" placeholder="Поиск по действиям..." />
          <CommandList>
            <CommandEmpty>Ничего не найдено.</CommandEmpty>
            <CommandGroup heading="Навигация">
              <CommandItem onSelect={() => setOpen(false)}><Calendar />Открыть календарь</CommandItem>
              <CommandItem onSelect={() => setOpen(false)}><User />Профиль</CommandItem>
              <CommandItem onSelect={() => setOpen(false)}><Settings />Настройки</CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </div>
    )
  },
}

export const UngroupedDialog: Story = {
  render: function UngroupedDemo() {
    const [open, setOpen] = useState(false)
    return <>
      <Button variant="outline" onClick={() => setOpen(true)}>Открыть список</Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput aria-label="Поиск действий" placeholder="Поиск действий..." />
        <CommandList>
          <CommandEmpty>Ничего не найдено.</CommandEmpty>
          {Array.from({ length: 12 }, (_, index) =>
            <CommandItem key={index} value={`Действие ${index + 1}`}>Действие {index + 1}</CommandItem>)}
        </CommandList>
      </CommandDialog>
    </>
  },
}
