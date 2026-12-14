import type { Meta, StoryObj } from '@storybook/react-vite'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'
import { Chart, type ChartConfig } from './index'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/primitives/display/card'

const data = [
  { month: 'Янв', desktop: 186, mobile: 80 },
  { month: 'Фев', desktop: 305, mobile: 200 },
  { month: 'Мар', desktop: 237, mobile: 120 },
  { month: 'Апр', desktop: 173, mobile: 190 },
  { month: 'Май', desktop: 209, mobile: 130 },
  { month: 'Июн', desktop: 214, mobile: 140 },
]

const chartConfig = {
  desktop: { label: 'Desktop', color: 'var(--color-chart-1)' },
  mobile: { label: 'Mobile', color: 'var(--color-chart-2)' },
} satisfies ChartConfig

const meta = {
  title: 'Components/Chart',
  component: Chart,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Chart>

export default meta
type Story = StoryObj<typeof meta>

export const BarChartDemo: Story = {
  args: { config: chartConfig, children: null },
  render: () => (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Загрузка по месяцам</CardTitle>
        <CardDescription>Январь — Июнь 2026</CardDescription>
      </CardHeader>
      <CardContent>
        <Chart.Container config={chartConfig} className="min-h-[240px] w-full">
          <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
            <Chart.Tooltip content={<Chart.TooltipContent />} />
            <Chart.Legend content={<Chart.LegendContent />} />
            <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
            <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
          </BarChart>
        </Chart.Container>
      </CardContent>
    </Card>
  ),
}
