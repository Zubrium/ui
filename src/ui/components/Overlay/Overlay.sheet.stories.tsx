import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Overlay } from './index'
import { Button } from '../../primitives/actions/button'
import { Input } from '../../primitives/forms/input'
import { Label } from '../../primitives/forms/label'

const meta = { title: 'Components/Overlay', parameters: { layout: 'centered' } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

function Demo({ side }: { side: 'top' | 'right' | 'bottom' | 'left' }) {
  const [open, setOpen] = useState(false)
  return (
    <Overlay
      mode="sheet"
      side={side}
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="outline">Открыть ({side})</Button>}
      title="Настройки"
      description={`Пример выдвижной панели (${side}).`}
      actions={<div className="flex justify-end gap-2 px-4"><Button variant="outline" onClick={() => setOpen(false)}>Закрыть</Button><Button onClick={() => setOpen(false)}>Сохранить</Button></div>}
    >
      <div className="grid gap-4 px-4">
        <div className="grid gap-2"><Label htmlFor={`name-${side}`}>Имя</Label><Input id={`name-${side}`} defaultValue="Onix" /></div>
        <div className="grid gap-2"><Label htmlFor={`role-${side}`}>Роль</Label><Input id={`role-${side}`} defaultValue="Admin" /></div>
      </div>
    </Overlay>
  )
}

export const SheetRight: Story = { render: () => <Demo side="right" /> }
export const SheetLeft: Story = { render: () => <Demo side="left" /> }
export const SheetTop: Story = { render: () => <Demo side="top" /> }
export const SheetBottom: Story = { render: () => <Demo side="bottom" /> }
