import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box, LayoutGrid, Settings } from 'lucide-react'
import { useState } from 'react'
import { NavPanel, type Item } from './components/NavPanel'
import { Button } from './primitives/actions/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './primitives/display/card'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './primitives/overlays/dialog'
import { Input } from './primitives/forms/input'
import { Label } from './primitives/forms/label'

const items: Item[] = [
  { id: 'projects', title: 'Проекты', to: '/projects', icon: LayoutGrid },
  { id: 'inventory', title: 'Материалы', to: '/inventory', icon: Box },
  { id: 'settings', title: 'Настройки', to: '/settings', icon: Settings },
]

function SurfaceReference() {
  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState(items[0].id)

  function navigate(item: Item) {
    setActiveId(item.id)
    setOpen(false)
  }

  return (
    <main className="mx-auto min-h-svh max-w-4xl px-5 pt-6 pb-12 sm:px-10 sm:pt-12 [--header-top:var(--space-lg)]">
      <header className="flex min-h-14 items-center justify-between gap-4">
        <p className="text-sm font-semibold text-muted-foreground">Мастерская ONIX</p>
        <div className="hidden sm:block">
          <NavPanel items={items} activeId={activeId} onNavigate={navigate} />
        </div>
        <div className="sm:hidden">
          <NavPanel items={items} preset="mobile" activeId={activeId} collapsed stacked open={open}
            onNavigate={navigate} onToggle={() => setOpen(!open)} />
        </div>
      </header>

      <h1 className="mt-10 mb-5 text-3xl font-semibold tracking-tight sm:mt-16 sm:text-4xl">Настройки проекта</h1>

      <div className="grid items-start gap-5 md:grid-cols-[3fr_2fr]">
        <Card>
          <CardHeader>
            <CardTitle>Основные данные</CardTitle>
            <CardDescription>Название проекта и контакт для уведомлений.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="reference-title">Название</Label>
              <Input id="reference-title" defaultValue="Светильник для студии" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reference-email">Почта</Label>
              <Input id="reference-email" type="email" defaultValue="studio@" aria-invalid="true" aria-describedby="reference-email-error" />
              <p id="reference-email-error" className="text-sm text-destructive">Укажите полный адрес почты.</p>
            </div>
            <Button className="w-fit" disabled>Сохранить</Button>
          </CardContent>
        </Card>

        <Card variant="outline">
          <CardHeader>
            <CardTitle>Доступ к проекту</CardTitle>
            <CardDescription>Пригласите коллег к работе над проектом.</CardDescription>
          </CardHeader>
          <CardContent>
            <Dialog>
              <DialogTrigger render={<Button variant="outline" />}>Пригласить участника</DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Пригласить участника</DialogTitle>
                  <DialogDescription>Отправьте приглашение на рабочую почту.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-2">
                  <Label htmlFor="reference-invitation">Рабочая почта</Label>
                  <Input id="reference-invitation" type="email" placeholder="name@example.com" />
                </div>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" />}>Отмена</DialogClose>
                  <DialogClose render={<Button />}>Готово</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}

const meta = {
  title: 'Foundations/Surfaces',
  component: SurfaceReference,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SurfaceReference>

export default meta

type Story = StoryObj<typeof meta>

export const Reference: Story = {}
