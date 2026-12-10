import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert, AlertDescription, AlertTitle } from './alert'

const meta = { title: 'Primitives/Feedback/Alert', component: Alert } satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="grid max-w-lg gap-3">
      <Alert variant="info">
        <AlertTitle>Проверьте почту</AlertTitle>
        <AlertDescription>Подтвердите адрес, чтобы получать обновления проекта.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <AlertTitle>Изменения сохранены</AlertTitle>
      </Alert>
      <Alert variant="warning">
        <AlertTitle>Срок приглашения истекает завтра</AlertTitle>
      </Alert>
      <Alert variant="destructive">
        <AlertTitle>Загрузка прервалась</AlertTitle>
        <AlertDescription>Проверьте соединение и загрузите файл ещё раз.</AlertDescription>
      </Alert>
    </div>
  ),
}
