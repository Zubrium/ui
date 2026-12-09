import type { Meta, StoryObj } from '@storybook/react-vite'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from './Chart'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/primitives/card'

const data = [
  { month: 'Янв', desktop: 186, mobile: 80 },
  { month: 'Фев', desktop: 305, mobile: 200 },
  { month: 'Мар', desktop: 237, mobile: 120 },
  { month: 'Апр', desktop: 173, mobile: 190 },
  { month: 'Май', desktop: 209, mobile: 130 },
  { month: 'Июн', desktop: 214, mobile: 140 },
]

const chartConfig = {
  desktop: { label: 'Desktop', color: 'var(--color-chart-1, oklch(0.646 0.222 41.116))' },
  mobile: { label: 'Mobile', color: 'var(--color-chart-2, oklch(0.6 0.118 184.704))' },
} satisfies ChartConfig

const meta = {
  title: 'Components/Chart',
  component: ChartContainer,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ChartContainer>

export default meta
type Story = StoryObj<typeof meta>

export const BarChartDemo: Story = {
  args: { config: chartConfig, children: null },
  render: () => (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Bar Chart</CardTitle>
        <CardDescription>Январь — Июнь 2026</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[240px] w-full">
          <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
            <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  ),
}
