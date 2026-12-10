import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@/ui/primitives/actions/button'
import { Input } from '@/ui/primitives/forms/input'
import { Label } from '@/ui/primitives/forms/label'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from './Sheet'

const meta = {
  title: 'Components/Sheet',
  component: Sheet,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Sheet>

export default meta
type Story = StoryObj<typeof meta>

function Demo({ side }: { side: 'top' | 'right' | 'bottom' | 'left' }) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Открыть ({side})</SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Настройки</SheetTitle>
          <SheetDescription>Пример выдвижной панели ({side}).</SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 px-4">
          <div className="grid gap-2"><Label htmlFor={`name-${side}`}>Имя</Label><Input id={`name-${side}`} defaultValue="Onix" /></div>
          <div className="grid gap-2"><Label htmlFor={`role-${side}`}>Роль</Label><Input id={`role-${side}`} defaultValue="Admin" /></div>
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>Закрыть</SheetClose>
          <Button>Сохранить</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export const Right: Story = { render: () => <Demo side="right" /> }
export const Left: Story = { render: () => <Demo side="left" /> }
export const Top: Story = { render: () => <Demo side="top" /> }
export const Bottom: Story = { render: () => <Demo side="bottom" /> }
