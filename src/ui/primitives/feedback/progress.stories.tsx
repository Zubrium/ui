import type { Meta, StoryObj } from '@storybook/react-vite'
import { Progress, ProgressLabel, ProgressValue } from './progress'

const meta = { title: 'Primitives/Feedback/Progress', component: Progress, args: { value: 64 } } satisfies Meta<typeof Progress>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Progress {...args} className="max-w-sm">
      <div className="flex justify-between gap-3">
        <ProgressLabel>Загрузка файлов</ProgressLabel>
        <ProgressValue />
      </div>
    </Progress>
  ),
}

export const Indeterminate: Story = {
  args: { value: null },
  render: (args) => <Progress {...args} className="max-w-sm"><ProgressLabel>Подготовка файлов</ProgressLabel></Progress>,
}
