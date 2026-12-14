import { AnalyticsChart, chartTypes, type ChartKind } from './index'
const data = [12, 19, 15, 21, 34, 28].map((sales, i) => ({ day: i + 1, sales, orders: sales - 5 + (i % 2) }))
export default {
  title: 'Components/Analytics',
  argTypes: { kind: { control: 'select', options: chartTypes } },
}
export const Explorer = {
  args: { kind: 'composed' },
  render: ({ kind }: { kind: ChartKind }) => (
    <AnalyticsChart
      title="Продажи и заказы"
      kind={kind}
      data={data}
      category="day"
      series={{ sales: { label: 'Продажи' }, orders: { label: 'Заказы' } }}
    />
  ),
}
