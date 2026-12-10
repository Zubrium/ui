import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Split } from './Split'
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/primitives/display/card'

const meta = { title: 'Layouts/Split', component: Split, parameters: { layout: 'padded' } } satisfies Meta<typeof Split>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Split gap="xl" collapse="md">
      <Card><CardContent>Левая колонка</CardContent></Card>
      <Card><CardContent>Правая колонка</CardContent></Card>
    </Split>
  ),
}

export const ResizableHorizontal: Story = {
  render: () => (
    <Split resizable ratio="2/1" gap="md" collapse="md" handle="grip" storageKey="storybook-split-h">
      <Card className="h-full"><CardHeader><CardTitle>Основное</CardTitle></CardHeader><CardContent>Потяните разделитель</CardContent></Card>
      <Card className="h-full"><CardHeader><CardTitle>Сайдбар</CardTitle></CardHeader><CardContent>Размеры сохраняются (localStorage)</CardContent></Card>
    </Split>
  ),
}

export const ResizableVertical: Story = {
  render: () => (
    <div style={{ height: 360 }}>
      <Split resizable orientation="vertical" gap="md" collapse="never" defaultSizes={{ '0': 35, '1': 65 }}>
        <Card className="h-full"><CardContent>Верхняя панель</CardContent></Card>
        <Card className="h-full"><CardContent>Нижняя панель</CardContent></Card>
      </Split>
    </div>
  ),
}

export const Controlled: Story = {
  render: function ControlledDemo() {
    const [sizes, setSizes] = useState<Record<string, number>>({ '0': 30, '1': 70 })
    return (
      <div className="space-y-3">
        <div className="text-sm text-muted-foreground">sizes: {sizes['0']?.toFixed(0)} / {sizes['1']?.toFixed(0)}</div>
        <Split resizable ratio="1/2" gap="md" collapse="never" sizes={sizes} onSizesChange={(next) => setSizes(next as Record<string, number>)}>
          <Card className="h-full"><CardContent>Панель A</CardContent></Card>
          <Card className="h-full"><CardContent>Панель B</CardContent></Card>
        </Split>
      </div>
    )
  },
}

export const CompoundApi: Story = {
  render: () => (
    <Split resizable gap="sm" collapse="md" handle="line">
      <Split.Panel id="nav" defaultSize="25%" minSize="15%" className="min-w-0">
        <Card className="h-full"><CardContent>Навигация</CardContent></Card>
      </Split.Panel>
      <Split.Handle variant="grip" />
      <Split.Panel id="content" defaultSize="75%" minSize="30%" className="min-w-0">
        <Card className="h-full"><CardContent>Контент (compound API: Split.Panel / Split.Handle)</CardContent></Card>
      </Split.Panel>
    </Split>
  ),
}
