import { Range } from '../shared/range'
import { ChartNoAxesCombined } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import * as R from 'recharts'
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '../../ui/components/Chart'
import { Button } from '../../ui/primitives/actions/button'
import { download } from '../shared/download'
export const chartTypes = [
  'line',
  'area',
  'sparkline',
  'bar',
  'horizontal',
  'grouped',
  'stacked',
  'pie',
  'donut',
  'radial',
  'scatter',
  'bubble',
  'histogram',
  'radar',
  'heatmap',
  'treemap',
  'composed',
] as const
export type ChartKind = (typeof chartTypes)[number]
export type Datum = Record<string, string | number | null>
export type AnalyticsProps = {
  kind: ChartKind
  title: string
  data: readonly Datum[]
  category: string
  series: ChartConfig
  syncGroup?: string
  format?: (value: number) => string
  bins?: number
  sizeKey?: string
}
export function histogram(values: number[], bins = 8) {
  const nums = values.filter(Number.isFinite)
  if (!nums.length) return []
  const min = nums.reduce((a, b) => Math.min(a, b)),
    max = nums.reduce((a, b) => Math.max(a, b))
  const n = max === min ? 1 : Math.max(1, Math.min(200, Math.floor(bins)))
  const step = (max - min) / n
  const result = Array.from({ length: n }, (_, i) => ({
    interval:
      String(+(min + i * step).toPrecision(5)) + ' – ' + String(+(min + (i + 1) * step).toPrecision(5)),
    count: 0,
  }))
  for (const value of nums) result[step ? Math.min(n - 1, Math.floor((value - min) / step)) : 0].count++
  return result
}
export function toCSV(rows: readonly Datum[], keys: string[]) {
  const escape = (v: Datum[string]) =>
    '"' +
    (typeof v === 'string' && /^[=+@\-\t\r]/.test(v) ? "'" : '') +
    String(v ?? '').replaceAll('"', '""') +
    '"'
  return [keys.map(escape).join(','), ...rows.map((row) => keys.map((k) => escape(row[k])).join(','))].join(
    '\r\n',
  )
}
export function AnalyticsChart({
  kind,
  title,
  data,
  category,
  series,
  syncGroup,
  format = String,
  bins,
  sizeKey,
}: AnalyticsProps) {
  const [hidden, hide] = useState<string[]>([]),
    [range, select] = useState<[number, number]>()
  const root = useRef<HTMLDivElement>(null)
  const [error, setError] = useState(false)
  const keys = Object.keys(series),
    visible = keys.filter((k) => !hidden.includes(k))
  const rows = data.slice(range?.[0] ?? 0, (range?.[1] ?? data.length - 1) + 1)
  const first = visible[0]
  const point = ['scatter', 'bubble'].includes(kind),
    horizontal = kind === 'horizontal',
    spark = kind === 'sparkline'
  const shares = ['pie', 'donut', 'radial', 'treemap'].includes(kind)
  const color = (key: string) =>
    'var(--color-' + key + ', var(--color-chart-' + ((keys.indexOf(key) % 5) + 1) + '))'
  const fill = (i: number) => 'var(--color-chart-' + ((i % 5) + 1) + ')'
  const tooltip = <R.Tooltip content={<ChartTooltipContent />} isAnimationActive={false} />
  const chartData =
    kind === 'histogram'
      ? histogram(
          rows.flatMap((r) => (typeof r[first] === 'number' ? [r[first] as number] : [])),
          bins,
        )
      : rows
  const cat = kind === 'histogram' ? 'interval' : category
  useEffect(() => {
    if (!syncGroup) return
    function sync(e: Event) {
      const detail = (e as CustomEvent).detail
      if (!detail) {
        select(undefined)
        return
      }
      const a = data.findIndex((r) => r[category] === detail[0]),
        b = data.findIndex((r) => r[category] === detail[1])
      if (a >= 0 && b >= a) select([a, b])
    }
    window.addEventListener('ui-range:' + syncGroup, sync)
    return () => window.removeEventListener('ui-range:' + syncGroup, sync)
  }, [syncGroup, data, category])
  function zoom(next?: [number, number]) {
    select(next)
    if (syncGroup)
      window.dispatchEvent(
        new CustomEvent('ui-range:' + syncGroup, { detail: next?.map((i) => data[i]?.[category]) }),
      )
  }
  function render() {
    if (kind === 'pie' || kind === 'donut')
      return (
        <R.PieChart>
          <R.Pie
            data={rows}
            nameKey={category}
            dataKey={first}
            innerRadius={kind === 'donut' ? '52%' : 0}
            isAnimationActive={false}
          >
            {rows.map((_, i) => (
              <R.Cell key={i} fill={fill(i)} />
            ))}
          </R.Pie>
          {tooltip}
        </R.PieChart>
      )
    if (kind === 'radial')
      return (
        <R.RadialBarChart
          data={rows.map((r, i) => ({ ...r, fill: fill(i) }))}
          innerRadius="15%"
          outerRadius="95%"
        >
          <R.RadialBar dataKey={first} isAnimationActive={false} />
          {tooltip}
        </R.RadialBarChart>
      )
    if (kind === 'treemap')
      return (
        <R.Treemap
          data={rows}
          dataKey={first}
          nameKey={category}
          fill={color(first)}
          isAnimationActive={false}
        >
          {tooltip}
        </R.Treemap>
      )
    if (kind === 'radar')
      return (
        <R.RadarChart data={rows}>
          <R.PolarGrid />
          <R.PolarAngleAxis dataKey={category} />
          {visible.map((k) => (
            <R.Radar
              key={k}
              dataKey={k}
              fill={color(k)}
              fillOpacity={0.2}
              stroke={color(k)}
              isAnimationActive={false}
            />
          ))}
          {tooltip}
        </R.RadarChart>
      )
    if (point)
      return (
        <R.ScatterChart>
          <R.XAxis dataKey={category} type="number" />
          <R.YAxis dataKey={first} type="number" />
          {kind === 'bubble' && <R.ZAxis dataKey={sizeKey ?? visible[1]} range={[24, 500]} />}
          <R.Scatter data={rows} fill={color(first)} isAnimationActive={false} />
          {tooltip}
        </R.ScatterChart>
      )
    return (
      <R.ComposedChart
        data={chartData}
        layout={horizontal ? 'vertical' : 'horizontal'}
        syncId={syncGroup}
        syncMethod="value"
      >
        {!spark && <R.CartesianGrid vertical={false} />}
        <R.XAxis
          hide={spark}
          dataKey={horizontal ? undefined : cat}
          type={horizontal ? 'number' : 'category'}
        />
        <R.YAxis
          hide={spark}
          type={horizontal ? 'category' : 'number'}
          dataKey={horizontal ? cat : undefined}
          tickFormatter={horizontal ? undefined : format}
          width={55}
        />
        {tooltip}
        {(kind === 'histogram' ? [first] : visible).map((k, i) => {
          const props = {
            dataKey: kind === 'histogram' ? 'count' : k,
            isAnimationActive: false,
            stroke: color(k),
          }
          if (kind === 'area') return <R.Area key={k} {...props} fill={color(k)} fillOpacity={0.16} />
          if (kind === 'line' || spark || (kind === 'composed' && i > 0))
            return <R.Line key={k} {...props} strokeWidth={2} dot={!spark} />
          return (
            <R.Bar
              key={k}
              {...props}
              stackId={kind === 'stacked' ? 'stack' : undefined}
              fill={color(k)}
              radius={4}
            />
          )
        })}
      </R.ComposedChart>
    )
  }
  const max = rows.reduce((m, r) => Math.max(m, ...visible.map((k) => Math.abs(Number(r[k]) || 0))), 1)
  const invalid =
    shares && (rows.some((r) => Number(r[first]) < 0) || !rows.some((r) => Number(r[first]) > 0))
  const columns = [...new Set([category, ...visible, ...(sizeKey ? [sizeKey] : [])])]
  const csv = (all: boolean) =>
    download(
      new Blob(
        [
          toCSV(
            all ? data : rows,
            all ? [...new Set([category, ...keys, ...(sizeKey ? [sizeKey] : [])])] : columns,
          ),
        ],
        { type: 'text/csv' },
      ),
      'data.csv',
    )
  return (
    <figure className="ui-module ui-workbench ui-report w-full">
      <figcaption className="ui-tools text-lg font-semibold">
        <ChartNoAxesCombined />
        {title}
      </figcaption>
      <div className="flex flex-wrap gap-2">
        {keys.map((k) => (
          <Button
            key={k}
            variant="ghost"
            size="sm"
            aria-pressed={visible.includes(k)}
            onClick={() => hide(hidden.includes(k) ? hidden.filter((x) => x !== k) : [...hidden, k])}
          >
            <i className="ui-key" style={{ background: series[k].color ?? color(k) }} />
            {series[k].label ?? k}
          </Button>
        ))}
      </div>
      <div ref={root}>
        {!rows.length || !first ? (
          <p role="status">Нет данных для отображения</p>
        ) : invalid ? (
          <p role="alert">Для долей нужны неотрицательные значения с ненулевой суммой</p>
        ) : kind === 'heatmap' ? (
          <div className="overflow-auto">
            <table>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <th>{r[category]}</th>
                    {visible.map((k) => (
                      <td
                        key={k}
                        className="p-3 text-center"
                        style={{
                          background:
                            'color-mix(in srgb, ' +
                            fill(keys.indexOf(k)) +
                            ' ' +
                            (Math.abs(Number(r[k])) / max) * 30 +
                            '%, transparent)',
                        }}
                      >
                        {r[k] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <ChartContainer config={series} className="w-full aspect-auto h-64 min-w-0">
            {render()}
          </ChartContainer>
        )}
      </div>
      {data.length > 1 && !shares && (
        <div className="flex flex-wrap items-center gap-2">
          <label className="ui-meter">
            Начало<span>{String(data[range?.[0] ?? 0]?.[category] ?? '')}</span>
            <Range
              aria-label="Начало диапазона"

              min={0}
              max={data.length - 1}
              value={range?.[0] ?? 0}
              onChange={(e) =>
                zoom([
                  Math.min(+e.target.value, range?.[1] ?? data.length - 1),
                  range?.[1] ?? data.length - 1,
                ])
              }
            />
          </label>
          <label className="ui-meter">
            Конец<span>{String(data[range?.[1] ?? data.length - 1]?.[category] ?? '')}</span>
            <Range
              aria-label="Конец диапазона"

              min={0}
              max={data.length - 1}
              value={range?.[1] ?? data.length - 1}
              onChange={(e) => zoom([range?.[0] ?? 0, Math.max(+e.target.value, range?.[0] ?? 0)])}
            />
          </label>
          <Button size="sm" variant="neutral" onClick={() => zoom()}>
            Весь период
          </Button>
        </div>
      )}
      <details>
        <summary>Данные</summary>
        <div className="overflow-auto">
          <table>
            <thead>
              <tr>
                {columns.map((k) => (
                  <th key={k}>{series[k]?.label ?? k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {columns.map((k) => (
                    <td key={k} className="p-2">
                      {typeof r[k] === 'number' ? format(r[k]) : (r[k] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <div className="flex gap-2 flex-wrap">
        <Button variant="neutral" onClick={() => csv(true)}>
          CSV
        </Button>
        <Button variant="neutral" onClick={() => csv(false)}>
          CSV · выборка
        </Button>
        <Button
          onClick={async () => {
            try {
              setError(false)
              const blob = await (await import('html-to-image')).toBlob(root.current!)
              if (!blob) throw Error()
              download(blob, 'chart.png')
            } catch {
              setError(true)
            }
          }}
        >
          PNG
        </Button>
      </div>
      {error && <p role="alert">Не удалось сохранить график</p>}
    </figure>
  )
}
