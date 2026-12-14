import { Grid2x2, RotateCcw, Volume2, Search } from 'lucide-react'
import { useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { Command, CommandsProvider, useCommand } from './index'
import { SoundProvider, useSound } from '../Sound'
export default { title: 'Components/Command' }
function Tools() {
  const [open, show] = useState(false)
  const [active, set] = useState(false)
  const { play } = useSound()
  useCommand({
    id: 'grid',
    icon: Grid2x2,
    label: 'Сетка',
    aliases: ['grid', 'layout'],
    pressed: active,
    shortcut: 'Alt+G',
    run: () => {
      set(!active)
      play('toggle')
    },
  })
  useCommand({
    id: 'clear',
    icon: RotateCcw,
    label: 'Сбросить',
    disabled: !active,
    run: () => set(false),
  })
  useCommand({
    id: 'listen',
    icon: Volume2,
    label: 'Прослушать',
    run: () => play('confirm', true),
  })
  useCommand({
    id: 'search',
    icon: Search,
    label: 'Найти',
    shortcut: 'Mod+K',
    run: () => show(true),
  })
  return (
    <>
      <Command presentation="dock" />
      <Command presentation="palette" open={open} onOpenChange={show} />
    </>
  )
}
export const Commands = {
  render: () => (
    <CommandsProvider>
      <SoundProvider enabled={false}>
        <Tools />
      </SoundProvider>
    </CommandsProvider>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /Прослушать/ }))
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Действие выполнено'))
    await userEvent.click(canvas.getByRole('button', { name: /Сетка/ }))
    await expect(canvas.getByRole('button', { name: /Сбросить/ })).toBeEnabled()
    const dockLabel = canvas.getByRole('button', { name: /Сетка/ }).textContent ?? ''
    await userEvent.click(canvas.getByRole('button', { name: /Найти/ }))
    const page = within(canvasElement.ownerDocument.body)
    const search = await page.findByPlaceholderText('Найти действие')
    await userEvent.type(search, 'layout')
    const paletteAction = page.getByRole('option', { name: /Сетка/ })
    await expect(paletteAction).toBeVisible()
    await expect(paletteAction).toHaveTextContent(dockLabel)
    await userEvent.click(paletteAction)
    await expect(canvas.getByRole('button', { name: /Сетка/ })).not.toHaveAttribute('aria-pressed', 'true')
  },
}
