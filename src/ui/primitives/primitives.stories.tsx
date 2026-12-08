import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '@/ui/primitives/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb'
import { Button } from '@/ui/primitives/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './card'
import { Input } from './input'
import { Label } from './label'
import { Stack } from '@/ui/layouts'
import { Separator } from './separator'

const meta = {
  title: 'Primitives/Primitives',
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Badges: Story = {
  render: () => (
    <Stack direction="row" gap="sm" wrap>
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="ghost">Ghost</Badge>
      <Badge variant="link">Link</Badge>
    </Stack>
  ),
}

export const CardExample: Story = {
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

export const FormFields: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}><Stack direction="column" gap="md">
      <Stack direction="column" gap="sm">
        <Label htmlFor="story-email">Email</Label>
        <Input id="story-email" type="email" placeholder="name@example.com" />
      </Stack>
      <Stack direction="column" gap="sm">
        <Label htmlFor="story-name">Имя</Label>
        <Input id="story-name" placeholder="Иван" />
      </Stack>
    </Stack></div>
  ),
}

export const Separators: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}><Stack direction="column" gap="md">
      <span>До разделителя</span>
      <Separator />
      <span>После разделителя</span>
    </Stack></div>
  ),
}

export const Breadcrumbs: Story = {
  render: () => (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<a href="#home" />}>Главная</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Каталог</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
}
