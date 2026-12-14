import type { ComponentProps } from 'react'
import { ChartContainer, ChartLegend, ChartLegendContent, ChartStyle, ChartTooltip, ChartTooltipContent, useChart, type ChartConfig } from './Chart'
import { AnalyticsView, type AnalyticsProps, type ChartKind, chartTypes, histogram, toCSV, type Datum } from './analytics'
import { omitProps } from '../shared/omit'

export type ChartProps =
  | ({ mode?: 'container' } & Omit<ComponentProps<typeof ChartContainer>, 'mode'>)
  | ({ mode: 'analytics' } & AnalyticsProps)

function ChartRoot(props: ChartProps) {
  if (props.mode === 'analytics') {
    const analytics = omitProps(props, ['mode'])
    return <AnalyticsView {...analytics} />
  }
  const container = omitProps(props, ['mode'])
  return <ChartContainer {...container} />
}

const Chart = Object.assign(ChartRoot, {
  Container: ChartContainer,
  Tooltip: ChartTooltip,
  TooltipContent: ChartTooltipContent,
  Legend: ChartLegend,
  LegendContent: ChartLegendContent,
  Style: ChartStyle,
  useChart,
})

export { Chart, chartTypes, histogram, toCSV, type ChartConfig, type ChartKind, type Datum, type AnalyticsProps }
