import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Anchor, Grid, Position, Split, Stack } from '@zubrium/ui/layouts'
import {
  Button, Heading, Text, Popover, PopoverTrigger, PopoverContent, ToastProvider, ToastViewport,
  ToastRoot, ToastTitle, ToastDescription, ToastClose, useToast,
} from '@zubrium/ui/primitives'
import { Overlay } from '@zubrium/ui/components/overlay'

const meta = { id: 'layouts-layers', title: 'Layouts/Layers', parameters: { layout: 'padded' } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

function LayerDemo() {
  const [cookie, setCookie] = useState(true)
  const [open, setOpen] = useState(false)
  const { add, toasts } = useToast()
  return <>
    <Position as="nav" position="fixed" layer="navigation" insetBlockStart="none" insetInline="none"
      aria-label="Навигация" style={{ background: 'var(--surface-raised)', padding: 'var(--space-md)' }}>
      Навигация
    </Position>
    <Stack direction="column" gap="md" style={{ paddingBlock: 'var(--space-2xl)' }}>
      <Button onClick={() => setOpen(true)}>Открыть диалог</Button>
      <Overlay mode="dialog" open={open} onOpenChange={setOpen} title="Настройки"
        trigger={<Button variant="outline">Настройки</Button>}>
        <Popover>
          <PopoverTrigger render={<Button variant="outline">Открыть подсказку</Button>} />
          <PopoverContent>Содержимое поверх диалога</PopoverContent>
        </Popover>
        <Button onClick={() => add({ title: 'Сохранено', description: 'Настройки обновлены' })}>Показать уведомление</Button>
      </Overlay>
    </Stack>
    {cookie && <Position as="aside" position="fixed" layer="cookie" insetBlockEnd="none" insetInline="none"
      aria-label="Уведомление о cookie" style={{ background: 'var(--surface-raised)', padding: 'var(--space-md)' }}>
      <Button onClick={() => setCookie(false)}>Принять cookie</Button>
    </Position>}
    <ToastViewport>{toasts.map((toast) => <ToastRoot key={toast.id} toast={toast}>
      <div><ToastTitle /><ToastDescription /></div><ToastClose />
    </ToastRoot>)}</ToastViewport>
  </>
}

export const Overlays: Story = {
  render: () => <ToastProvider><LayerDemo /></ToastProvider>,
}

export const ResponsivePage: Story = {
  render: () => <Stack direction="column" gap="xl">
    <Stack direction="column" gap="md" data-testid="intro">
      <Text variant="label">Каталог</Text>
      <Heading as="h1" size="display">Международная образовательная платформа</Heading>
      <Text variant="lead">Материалы и события для команд.</Text>
    </Stack>
    <Split ratio="2/1" collapse="md" gap="lg" data-testid="split">
      <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap="md" data-testid="grid">
        {['Материалы', 'События', 'Команды'].map((name) => <Anchor key={name} isolate
          style={{ background: 'var(--surface-raised)', padding: 'var(--space-lg)' }}>
          <Position localLayer="content" position="relative">{name}</Position>
        </Anchor>)}
      </Grid>
      <Stack direction={{ base: 'column', sm: 'row', lg: 'column' }} gap={{ base: 'sm', md: 'lg' }} data-testid="stack">
        <span>Фильтры</span><Button>Применить</Button>
      </Stack>
    </Split>
  </Stack>,
}

export const NarrowIntro: Story = {
  render: () => <Anchor style={{ width: 'min(100%, 22rem)' }}>
    <Stack direction="column" gap="md" data-testid="intro">
      <Text variant="label">Каталог</Text>
      <Heading as="h1" size="display">Международноеобразование</Heading>
      <Text>Материалы команды.</Text>
    </Stack>
  </Anchor>,
}

export const RightToLeft: Story = {
  render: () => <Anchor isolate dir="rtl" style={{ height: 160, background: 'var(--surface-raised)' }}>
    <Position position="absolute" localLayer="content" placement="block-start-inline-start" insetInlineStart="md" insetBlockStart="md">
      Начало
    </Position>
    <Position position="absolute" localLayer="foreground" placement="block-end-inline-end" insetInlineEnd="md" insetBlockEnd="md">
      Конец
    </Position>
  </Anchor>,
}
