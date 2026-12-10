'use client'

import * as React from 'react'
import * as Recharts from 'recharts'
import { cn } from '@/lib/utils'

export type ChartConfig = Record<string, { label?: React.ReactNode; icon?: React.ComponentType; color?: string; theme?: { light: string; dark: string } }>

type ChartContextProps = { config: ChartConfig }
const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) throw new Error('useChart must be used within a <ChartContainer />')
  return context
}

function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<'div'> & {
  config: ChartConfig
  children: React.ComponentProps<typeof Recharts.ResponsiveContainer>['children']
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id || uniqueId.replace(/:/g, '')}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        className={cn(
          "flex aspect-video min-w-0 justify-center rounded-xl border border-border bg-card p-3 text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line]:stroke-chart-grid [&_.recharts-curve.recharts-tooltip-cursor]:stroke-chart-grid [&_.recharts-dot]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-polar-grid_line]:stroke-chart-grid [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-selection [&_.recharts-reference-line_line]:stroke-chart-grid [&_.recharts-sector]:outline-hidden [&_.recharts-surface]:outline-hidden",
          className,
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <Recharts.ResponsiveContainer>{children}</Recharts.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const entries = Object.entries(config).filter(([, value]) => value.color || value.theme)
  if (!entries.length) return null
  const selector = `[data-chart=${JSON.stringify(id)}]`

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
${selector} {
${entries
  .map(([key, item]) => {
    const color = item.color ?? item.theme?.light
    return color ? `  --color-${key}: ${color};` : null
  })
  .filter(Boolean)
  .join('\n')}
}
.dark ${selector}, [data-theme="dark"] ${selector} {
${entries
  .map(([key, item]) => {
    const color = item.theme?.dark ?? item.color
    return color ? `  --color-${key}: ${color};` : null
  })
  .filter(Boolean)
  .join('\n')}
}
`,
      }}
    />
  )
}

const ChartTooltip = Recharts.Tooltip

function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = 'dot',
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  formatter,
  color,
  nameKey,
  labelKey,
 }: React.ComponentProps<'div'> & {
  active?: boolean
  payload?: Array<{ name?: string; dataKey?: string; value?: number | string; color?: string; payload?: Record<string, unknown> & { fill?: string } }>
  label?: React.ReactNode
  labelFormatter?: (label: React.ReactNode, payload: Array<unknown>) => React.ReactNode
  formatter?: (value: unknown, name: unknown, item: unknown, index: number, payload: unknown) => React.ReactNode
  color?: string
  hideLabel?: boolean
  hideIndicator?: boolean
  indicator?: 'line' | 'dot' | 'dashed'
  nameKey?: string
  labelKey?: string
}) {
  const { config } = useChart()
  if (!active || !payload?.length) return null

  const tooltipLabel = (() => {
    if (hideLabel) return null
    const item = payload[0]
    const key = `${labelKey || item?.dataKey || item?.name || 'value'}`
    const itemConfig = config[key]
    const value = !labelKey && typeof label === 'string' ? config[label]?.label || label : itemConfig?.label
    if (labelFormatter) return <div className="font-medium">{labelFormatter(value, payload)}</div>
    if (!value) return null
    return <div className="font-medium">{value}</div>
  })()

  return (
    <div className={cn('ui-overlay-surface grid min-w-32 gap-1.5 rounded-lg px-3 py-2 text-xs text-popover-foreground', className)}>
      {tooltipLabel}
      <div className="grid gap-1.5">
        {payload.map((item, index) => {
          const key = `${nameKey || item.name || item.dataKey || 'value'}`
          const itemConfig = config[key]
          const indicatorColor = color || item.payload?.fill || item.color
          return (
            <div key={item.dataKey ?? index} className="flex flex-wrap items-center gap-2 [&>svg]:size-2.5 [&>svg]:text-muted-foreground">
              {!hideIndicator ? (
                <div
                  className={cn('shrink-0 rounded-[2px] border-(--chart-indicator) bg-(--chart-indicator)', {
                    'h-2.5 w-2.5': indicator === 'dot',
                    'w-1 h-2.5': indicator === 'line',
                    'w-0 border-[1.5px] border-dashed bg-transparent': indicator === 'dashed',
                  })}
                  style={{ '--chart-indicator': indicatorColor } as React.CSSProperties}
                />
              ) : null}
              <div className="flex flex-1 items-center justify-between gap-2 leading-none">
                <span className="text-muted-foreground">{itemConfig?.label || item.name}</span>
                {item.value !== undefined && item.value !== null ? (
                  <span className="font-mono font-medium text-foreground tabular-nums">
                    {formatter ? formatter(item.value, item.name, item, index, item.payload) : String(item.value)}
                  </span>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const ChartLegend = Recharts.Legend

function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = 'bottom',
  nameKey,
 }: React.ComponentProps<'div'> & {
  payload?: Array<{ value?: string; dataKey?: string; color?: string }>
  verticalAlign?: 'top' | 'bottom' | 'middle'
  hideIcon?: boolean
  nameKey?: string
}) {
  const { config } = useChart()
  if (!payload?.length) return null
  return (
    <div className={cn('flex flex-wrap items-center justify-center gap-x-4 gap-y-1', verticalAlign === 'top' ? 'pb-3' : 'pt-3', className)}>
      {payload.map((item) => {
        const key = `${nameKey || item.dataKey || 'value'}`
        const itemConfig = config[key]
        return (
          <div key={item.value} className="flex items-center gap-1.5 [&>svg]:size-3 [&>svg]:text-muted-foreground">
            {!hideIcon ? <div className="h-2 w-2 shrink-0 rounded-[2px]" style={{ backgroundColor: item.color }} /> : null}
            {itemConfig?.label || item.value}
          </div>
        )
      })}
    </div>
  )
}

export { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, ChartStyle, useChart }
