import type { Meta, StoryObj } from '@storybook/react-vite'
import { Heading, Text, ButtonLink, Separator } from '@zubrium/ui/primitives'
import { Section, Stack, Anchor, Position } from '@zubrium/ui/layouts'

const meta = { title: 'Primitives/Typography', parameters: { layout: 'fullscreen' } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Roles: Story = {
  render: () => <Section>
    <Stack direction="column" gap="lg">
      <Heading as="h1" size="display">Крупный заголовок<br />с явным переносом</Heading>
      <Heading as="h2" size="xl" weight="semibold">Заголовок раздела</Heading>
      <Heading as="h3" size="sm" leading="tight">Компактный заголовок</Heading>
      <Text variant="lead">Вводный текст задаёт контекст.</Text>
      <Text>Основной текст интерфейса.</Text>
      <Text variant="caption" color="muted">Подпись к содержимому</Text>
      <Text variant="label" tracking="wide">Надзаголовок</Text>
    </Stack>
  </Section>,
}

export const Composition: Story = {
  render: () => <Section minHeight="viewport" headerOffset="header">
    <Anchor isolate>
      <Position position="absolute" inset="none" localLayer="background" pointerEvents="none" clip aria-hidden="true" inert>
        <svg viewBox="0 0 400 240" width="100%" height="100%" preserveAspectRatio="xMaxYMid meet">
          <g fill="none" stroke="var(--color-hairline)" strokeWidth="2">
            <circle cx="300" cy="120" r="85" />
            <circle cx="300" cy="120" r="58" />
          </g>
          <circle cx="300" cy="120" r="10" fill="var(--color-accent)" />
        </svg>
      </Position>
      <Position position="relative" localLayer="content">
        <Stack direction="column" gap="lg">
          <Text variant="label">Раздел</Text>
          <Heading as="h1" size="display" measure="wide">Материалы<br />для команды</Heading>
          <Text variant="lead" measure="wide">Выберите нужный раздел.</Text>
          <Stack direction="row" gap="sm" wrap>
            <ButtonLink render={<a href="#materials" />}>Открыть материалы</ButtonLink>
          </Stack>
          <Separator />
          <Text id="materials" variant="caption">Каталог материалов</Text>
        </Stack>
      </Position>
    </Anchor>
  </Section>,
}

export const Formatting: Story = {
  render: () => <Section><Stack direction="column" gap="lg">
    <Heading size="lg" typograf>{'"Онлайн-исследование" - итоги'}</Heading>
    <Text size="lg" typograf lines={3}>{'В этом разделе - результаты исследования и комментарии команды.'}</Text>
    <Text typograf={{ locale: 'en-US' }}>{'The team said "Hello" - and began.'}</Text>
    <Text variant="overline">Исследование</Text>
    <Text variant="quote" typograf>{'"Всё понятно", - отметил участник.'}</Text>
    <Text variant="code">{'const value = 1'}</Text>
  </Stack></Section>,
}
