import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '@/ui/layouts'
import { Button } from '../actions/button'
import { Badge } from './badge'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './card'

const meta = {
  title: 'Primitives/Display/Card',
  component: Card,
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Stack direction="row" gap="lg" wrap align="start">
      <Card style={{ maxWidth: 360 }}>
        <CardHeader>
          <CardTitle>Default</CardTitle>
          <CardDescription>Базовая карточка</CardDescription>
          <CardAction>
            <Badge variant="outline">Demo</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>Содержимое карточки использует семантические токены.</CardContent>
        <CardFooter>
          <Button size="sm">Действие</Button>
        </CardFooter>
      </Card>
      <Card variant="outline" style={{ maxWidth: 360 }}>
        <CardHeader>
          <CardTitle>Outline</CardTitle>
          <CardDescription>Вариант с рамкой</CardDescription>
        </CardHeader>
        <CardContent>Подходит для нейтральных блоков и списков.</CardContent>
      </Card>
      <Card variant="muted" style={{ maxWidth: 360 }}>
        <CardHeader>
          <CardTitle>Muted</CardTitle>
          <CardDescription>Вариант с мягким фоном</CardDescription>
        </CardHeader>
        <CardContent>Используется для вторичного контента.</CardContent>
      </Card>
    </Stack>
  ),
}
