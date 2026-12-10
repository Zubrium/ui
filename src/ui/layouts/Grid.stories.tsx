import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Grid } from './Grid'
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/primitives/display/card'

const meta = { title: 'Layouts/Grid', component: Grid, parameters: { layout: 'padded' } } satisfies Meta<typeof Grid>
export default meta
type Story = StoryObj<typeof meta>

export const AutoFit: Story = {
  render: () => (
    <Grid minColumnWidth="md" gap="lg">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i}><CardContent>Item {i + 1}</CardContent></Card>
      ))}
    </Grid>
  ),
}

export const ThreeColumns: Story = {
  render: () => (
    <Grid columns={3} gap="md">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i}><CardContent>Cell {i + 1}</CardContent></Card>
      ))}
    </Grid>
  ),
}

export const ResizableColumns: Story = {
  render: () => (
    <Grid columns={3} gap="md" resizable handle="grip" storageKey="storybook-grid-3">
      <Card className="h-full"><CardHeader><CardTitle>Колонка 1</CardTitle></CardHeader><CardContent>Ресайз</CardContent></Card>
      <Card className="h-full"><CardHeader><CardTitle>Колонка 2</CardTitle></CardHeader><CardContent>между колонками</CardContent></Card>
      <Card className="h-full"><CardHeader><CardTitle>Колонка 3</CardTitle></CardHeader><CardContent>сохраняется</CardContent></Card>
    </Grid>
  ),
}

export const ControlledResizable: Story = {
  render: function Demo() {
    const [sizes, setSizes] = useState<Record<string, number>>({ '0': 25, '1': 50, '2': 25 })
    return (
      <div className="space-y-3">
        <div className="text-sm text-muted-foreground">{Object.values(sizes).map((v) => v.toFixed(0)).join(' / ')}%</div>
        <Grid columns={3} gap="sm" resizable sizes={sizes} onSizesChange={(next) => setSizes(next as Record<string, number>)}>
          <Grid.Item id="0"><Card className="h-full"><CardContent>A</CardContent></Card></Grid.Item>
          <Grid.Item id="1"><Card className="h-full"><CardContent>B</CardContent></Card></Grid.Item>
          <Grid.Item id="2"><Card className="h-full"><CardContent>C</CardContent></Card></Grid.Item>
        </Grid>
      </div>
    )
  },
}
