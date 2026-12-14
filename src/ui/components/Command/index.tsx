import type { ComponentProps } from 'react'
import {
  CommandBase,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from './Command'
import { CommandPalette, CommandMenuItems } from './palette'
import { CommandsProvider, Dock, useCommand, useCommands, useShortcut, type Action } from './registry'
import { omitProps } from '../shared/omit'

export type CommandPresentation = 'inline' | 'palette' | 'dock'
export type CommandProps =
  | ({ presentation?: 'inline' } & ComponentProps<typeof CommandBase>)
  | ({ presentation: 'palette'; open: boolean; onOpenChange: (open: boolean) => void })
  | ({ presentation: 'dock' } & ComponentProps<typeof Dock>)

function CommandRoot(props: CommandProps) {
  const presentation = props.presentation ?? 'inline'
  if (presentation === 'palette') {
    const palette = props as Extract<CommandProps, { presentation: 'palette' }>
    return <CommandPalette open={palette.open} onOpenChange={palette.onOpenChange} />
  }
  if (presentation === 'dock') {
    const dockProps = omitProps(props as Extract<CommandProps, { presentation: 'dock' }>, ['presentation'])
    return <Dock {...dockProps} />
  }
  const commandProps = omitProps(props as Extract<CommandProps, { presentation?: 'inline' }>, ['presentation'])
  return <CommandBase {...commandProps} />
}

const Command = Object.assign(CommandRoot, {
  Dialog: CommandDialog,
  Input: CommandInput,
  List: CommandList,
  Empty: CommandEmpty,
  Group: CommandGroup,
  Item: CommandItem,
  Separator: CommandSeparator,
  Shortcut: CommandShortcut,
  Provider: CommandsProvider,
  useCommand,
  useCommands,
  useShortcut,
  MenuItems: CommandMenuItems,
})

export { Command, CommandsProvider, useCommand, useCommands, useShortcut, CommandMenuItems, type Action }
