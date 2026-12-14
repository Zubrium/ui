import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
  CommandShortcut,
} from '../../ui/components/Command'
import { ContextMenuItem, ContextMenuShortcut } from '../../ui/components/ContextMenu'
import { useCommands } from './commands'

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { actions, execute } = useCommands()
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Найти действие" />
      <CommandList>
        <CommandEmpty>Нет совпадений</CommandEmpty>
        {actions.map((a) => (
          <CommandItem
            key={a.id}
            value={a.id}
            keywords={[a.label, ...(a.aliases ?? [])]}
            disabled={a.disabled}
            onSelect={() => {
              onOpenChange(false)
              execute(a.id)
            }}
          >
            {a.label}
            <CommandShortcut>{a.shortcut}</CommandShortcut>
          </CommandItem>
        ))}
      </CommandList>
    </CommandDialog>
  )
}
export function CommandMenuItems({ ids }: { ids?: string[] }) {
  const { actions, execute } = useCommands()
  return (
    <>
      {actions
        .filter((a) => !ids || ids.includes(a.id))
        .map((a) => (
          <ContextMenuItem key={a.id} disabled={a.disabled} onClick={() => execute(a.id)}>
            {a.label}
            <ContextMenuShortcut>{a.shortcut}</ContextMenuShortcut>
          </ContextMenuItem>
        ))}
    </>
  )
}
