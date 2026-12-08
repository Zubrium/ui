import type { Meta, StoryObj } from '@storybook/react-vite'
import { Grid } from './Grid'
import { Card, CardContent } from '@/ui/primitives/card'

const meta = { title: 'Layouts/Grid', component: Grid } satisfies Meta<typeof Grid>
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
