import type { Meta, StoryObj } from '@storybook/react-vite'
import { Split } from './Split'
import { Card, CardContent } from '@/ui/primitives/card'

const meta = { title: 'Layouts/Split', component: Split } satisfies Meta<typeof Split>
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

export const TwoToOne: Story = {
  render: () => (
    <Split ratio="2/1" gap="lg" collapse="never">
      <Card><CardContent>Основное</CardContent></Card>
      <Card><CardContent>Сайд</CardContent></Card>
    </Split>
  ),
}
