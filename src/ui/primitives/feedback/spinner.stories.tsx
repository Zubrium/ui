import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../actions/button'
import { Spinner } from './spinner'

const meta = { title: 'Primitives/Feedback/Spinner', component: Spinner } satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { label: 'Загрузка файлов', className: 'size-6' } }

export const InButton: Story = {
  render: () => <Button disabled><Spinner />Сохранение</Button>,
}
