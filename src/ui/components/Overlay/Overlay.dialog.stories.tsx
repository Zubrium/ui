import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { useState } from 'react'
import { Overlay } from './index'
import { Button } from '../../primitives/actions/button'
import { Input } from '../../primitives/forms/input'
import { Label } from '../../primitives/forms/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../primitives/forms/select'
import { Stack } from '../../layouts'

const meta = { title: 'Components/Overlay' } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

function DialogDemo({ withSelect = false, initiallyOpen = false }: { withSelect?: boolean; initiallyOpen?: boolean }) {
  const [open, setOpen] = useState(initiallyOpen)
  return (
    <Overlay
      mode="dialog"
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="outline">{withSelect ? 'Открыть настройки' : 'Открыть диалог'}</Button>}
      title="Настройки проекта"
      description={withSelect ? 'Выберите, кто сможет открыть проект.' : 'Измените параметры и сохраните результат.'}
      actions={<><Button variant="outline" onClick={() => setOpen(false)}>Отмена</Button><Button onClick={() => setOpen(false)}>{withSelect ? 'Готово' : 'Сохранить'}</Button></>}
    >
      {withSelect ? (
        <div className="grid gap-2">
          <Label htmlFor="dialog-access">Доступ</Label>
          <Select defaultValue="team" items={{ team: 'Только команда', link: 'По ссылке' }}>
            <SelectTrigger id="dialog-access"><SelectValue /></SelectTrigger>
            <SelectContent position="popper"><SelectItem value="team">Только команда</SelectItem><SelectItem value="link">По ссылке</SelectItem></SelectContent>
          </Select>
        </div>
      ) : (
        <Stack direction="column" gap="md"><Stack direction="column" gap="sm"><Label htmlFor="project-name">Название</Label><Input id="project-name" defaultValue="ONIX UI Kit" /></Stack></Stack>
      )}
    </Overlay>
  )
}

export const Dialog: Story = { render: () => <DialogDemo initiallyOpen /> }
export const DialogWithSelect: Story = {
  render: () => <DialogDemo withSelect />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    await userEvent.click(canvas.getByRole('button', { name: 'Открыть настройки' }))
    const dialog = page.getByRole('dialog', { name: 'Настройки проекта' })
    await expect(dialog).toHaveAttribute('data-open', '')
    const access = page.getByRole('combobox', { name: 'Доступ' })
    await userEvent.click(access)
    await userEvent.click(await page.findByRole('option', { name: 'По ссылке' }))
    await waitFor(() => expect(access).toHaveTextContent('По ссылке'))
    await userEvent.click(page.getByRole('button', { name: 'Готово' }))
    await expect(dialog).not.toHaveAttribute('data-open')
  },
}
