import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '@/ui/primitives/display/badge'
import { Table } from './index'

const rows = [
  { name: 'Button', status: 'Готов', owner: 'UI' },
  { name: 'Dialog', status: 'Новый', owner: 'UI' },
  { name: 'Table', status: 'Новый', owner: 'UI' },
]

const meta = {
  title: 'Components/Table',
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Semantic: Story = {
  render: () => (
    <Table>
      <Table.Caption>Компоненты UI kit</Table.Caption>
      <Table.Header>
        <Table.Row>
          <Table.Head>Компонент</Table.Head>
          <Table.Head>Статус</Table.Head>
          <Table.Head>Владелец</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map((row) => (
          <Table.Row key={row.name}>
            <Table.Cell className="font-medium">{row.name}</Table.Cell>
            <Table.Cell>
              <Badge variant={row.status === 'Готов' ? 'secondary' : 'outline'}>{row.status}</Badge>
            </Table.Cell>
            <Table.Cell>{row.owner}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
}
