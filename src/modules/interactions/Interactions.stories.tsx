import { Grid2x2, RotateCcw, Volume2, Search } from 'lucide-react'
import { useState } from 'react'
import { CommandPalette, CommandsProvider, Dock, SoundProvider, useCommand, useSound } from './index'
export default { title: 'Components/Dock' }
function Tools() {
  const [open, show] = useState(false)
  const [active, set] = useState(false)
  const { play } = useSound()
  useCommand({
    id: 'grid',
    icon: Grid2x2,
    label: 'Сетка',
    pressed: active,
    shortcut: 'Alt+G',
    run: () => {
      set(!active)
      play('toggle')
    },
  })
  useCommand({ id: 'clear', icon: RotateCcw, label: 'Сбросить', disabled: !active, run: () => set(false) })
  useCommand({ id: 'listen', icon: Volume2, label: 'Прослушать', run: () => play('confirm', true) })
  useCommand({ id: 'search', icon: Search, label: 'Найти', shortcut: 'Mod+K', run: () => show(true) })
  return (
    <>
      <Dock />
      <CommandPalette open={open} onOpenChange={show} />
    </>
  )
}
export const Commands = {
  render: () => (
    <CommandsProvider>
      <SoundProvider>
        <Tools />
      </SoundProvider>
    </CommandsProvider>
  ),
}
