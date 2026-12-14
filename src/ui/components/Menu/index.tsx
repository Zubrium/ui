import { createContext, useContext, type ComponentProps, type ReactNode } from 'react'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from './dropdown'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from './context'

export type MenuMode = 'dropdown' | 'context'
const ModeContext = createContext<MenuMode>('dropdown')

type MenuRootProps = {
  mode?: MenuMode
  children?: ReactNode
} & (ComponentProps<typeof DropdownMenu> | ComponentProps<typeof ContextMenu>)

function MenuRoot({ mode = 'dropdown', children, ...props }: MenuRootProps) {
  const root = mode === 'context'
    ? <ContextMenu {...(props as ComponentProps<typeof ContextMenu>)}>{children}</ContextMenu>
    : <DropdownMenu {...(props as ComponentProps<typeof DropdownMenu>)}>{children}</DropdownMenu>
  return <ModeContext.Provider value={mode}>{root}</ModeContext.Provider>
}

function MenuTrigger(props: ComponentProps<typeof DropdownMenuTrigger>) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuTrigger {...(props as ComponentProps<typeof ContextMenuTrigger>)} />
    : <DropdownMenuTrigger {...props} />
}

function MenuContent(props: ComponentProps<typeof DropdownMenuContent>) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuContent {...(props as ComponentProps<typeof ContextMenuContent>)} />
    : <DropdownMenuContent {...props} />
}

function MenuItem(props: ComponentProps<typeof DropdownMenuItem>) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuItem {...(props as ComponentProps<typeof ContextMenuItem>)} />
    : <DropdownMenuItem {...props} />
}

function MenuCheckboxItem(props: ComponentProps<typeof DropdownMenuCheckboxItem> & { inset?: boolean }) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuCheckboxItem {...(props as ComponentProps<typeof ContextMenuCheckboxItem>)} />
    : <DropdownMenuCheckboxItem {...props} />
}

function MenuRadioGroup(props: ComponentProps<typeof DropdownMenuRadioGroup>) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuRadioGroup {...(props as ComponentProps<typeof ContextMenuRadioGroup>)} />
    : <DropdownMenuRadioGroup {...props} />
}

function MenuRadioItem(props: ComponentProps<typeof DropdownMenuRadioItem>) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuRadioItem {...(props as ComponentProps<typeof ContextMenuRadioItem>)} />
    : <DropdownMenuRadioItem {...props} />
}

function MenuLabel(props: ComponentProps<typeof DropdownMenuLabel>) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuLabel {...(props as ComponentProps<typeof ContextMenuLabel>)} />
    : <DropdownMenuLabel {...props} />
}

function MenuSeparator(props: ComponentProps<typeof DropdownMenuSeparator>) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuSeparator {...(props as ComponentProps<typeof ContextMenuSeparator>)} />
    : <DropdownMenuSeparator {...props} />
}

function MenuShortcut(props: ComponentProps<typeof DropdownMenuShortcut>) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuShortcut {...props} />
    : <DropdownMenuShortcut {...props} />
}

function MenuGroup(props: ComponentProps<typeof DropdownMenuGroup>) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuGroup {...(props as ComponentProps<typeof ContextMenuGroup>)} />
    : <DropdownMenuGroup {...props} />
}

function MenuPortal(props: ComponentProps<typeof DropdownMenuPortal>) {
  return useContext(ModeContext) === 'context'
    ? <ContextMenuPortal {...(props as ComponentProps<typeof ContextMenuPortal>)} />
    : <DropdownMenuPortal {...props} />
}

const Menu = Object.assign(MenuRoot, {
  Trigger: MenuTrigger,
  Content: MenuContent,
  Item: MenuItem,
  CheckboxItem: MenuCheckboxItem,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
  Label: MenuLabel,
  Separator: MenuSeparator,
  Shortcut: MenuShortcut,
  Group: MenuGroup,
  Portal: MenuPortal,
  Sub: ContextMenuSub,
  SubContent: ContextMenuSubContent,
  SubTrigger: ContextMenuSubTrigger,
})

export { Menu }
