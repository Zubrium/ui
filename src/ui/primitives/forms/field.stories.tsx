import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, FieldDescription, FieldError, FieldLabel } from './field'
import { Input } from './input'

const meta = { title: 'Primitives/Forms/Field', component: Field } satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Field className="max-w-sm">
      <FieldLabel>Рабочая почта</FieldLabel>
      <Input name="email" type="email" placeholder="name@example.com" />
      <FieldDescription>Сюда придёт приглашение в проект.</FieldDescription>
    </Field>
  ),
}

export const Invalid: Story = {
  render: () => (
    <Field className="max-w-sm" invalid>
      <FieldLabel>Рабочая почта</FieldLabel>
      <Input name="email" type="email" defaultValue="studio@" />
      <FieldDescription>Сюда придёт приглашение в проект.</FieldDescription>
      <FieldError match>Укажите полный адрес почты.</FieldError>
    </Field>
  ),
}
