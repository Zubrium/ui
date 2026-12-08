import type { Meta, StoryObj } from '@storybook/react-vite'
import { Page, PageIntro, Section, Stack } from '@/ui/layouts'

const meta = {
  title: 'Layouts/Page',
  parameters: { layout: 'fullscreen' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const PageShell: Story = {
  render: () => (
    <Page title="Заголовок страницы">
      <p>Стандартная оболочка страницы с сеткой, совпадающей с шапкой.</p>
    </Page>
  ),
}

export const Intro: Story = {
  render: () => (
    <Section paddingY="md" tone="transparent">
      <PageIntro
        eyebrow="Раздел"
        title="Введение в раздел"
        description="Короткое описание, которое задаёт контекст страницы."
      />
    </Section>
  ),
}

export const ContainerStack: Story = {
  render: () => (
    <Section paddingY="md" tone="transparent" size="sm">
      <Stack direction="row" justify="between" align="center" gap="md">
        <span>Левый элемент</span>
        <span>Правый элемент</span>
      </Stack>
    </Section>
  ),
}

export const CenteredPage: Story = {
  render: () => (
    <Page title="Пустое состояние" centered>
      <p>Контент по центру.</p>
    </Page>
  ),
}
