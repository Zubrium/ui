import type { Meta, StoryObj } from '@storybook/react-vite'
import { useSyncExternalStore } from 'react'
import { Hero, Container } from '@zubrium/ui/layouts'
import { ButtonLink } from '@zubrium/ui/primitives'

const meta = {
  title: 'Layouts/Hero',
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Hero>
export default meta
type Story = StoryObj<typeof meta>

const motionQuery = '(prefers-reduced-motion: reduce)'
function subscribeToMotion(callback: () => void) {
  const query = window.matchMedia(motionQuery)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
function Illustration({ isolated = false }: { isolated?: boolean }) {
  const reduced = useSyncExternalStore(subscribeToMotion, () => window.matchMedia(motionQuery).matches, () => true)
  return <svg viewBox={isolated ? "270 70 530 390" : "0 0 800 520"} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="none" stroke="var(--color-accent)" strokeWidth="2">
      <ellipse cx="535" cy="260" rx="230" ry="155" opacity=".25" />
      <ellipse cx="535" cy="260" rx="180" ry="115" opacity=".4" />
      <g>
        {!reduced && <animateTransform attributeName="transform" type="rotate" from="0 535 260" to="360 535 260" dur="24s" repeatCount="indefinite" />}
        <ellipse cx="535" cy="260" rx="135" ry="78" transform="rotate(-25 535 260)" opacity=".7" />
        <circle cx="650" cy="207" r="13" fill="var(--color-accent)" />
      </g>
      <circle cx="535" cy="260" r="46" fill="var(--surface-accent)" />
    </g>
  </svg>
}

const common = {
  eyebrow: 'Платформа',
  title: <>Пространство для<br />новых возможностей</>,
  description: 'Собирайте выразительные интерфейсы из универсальных компонентов.',
  actions: <ButtonLink render={<a href="#start" />}>Начать работу</ButtonLink>,
  illustration: <Illustration />,
  caption: 'Обзор платформы',
  navigation: <><a href="#details">Подробнее</a><a href="#contacts">Контакты</a></>,
  navigationLabel: 'Навигация по экрану',
}

export const Split: Story = {
  render: () => <Hero {...common} illustration={<Illustration isolated />} layout="split" ratio="copy-wide" />,
}

export const Background: Story = {
  render: () => <Hero {...common} layout="background" height="viewport" headerOffset="header" overlay="strong" />,
}

export const MobileComposition: Story = {
  render: () => <Container size="sm" gutter="none">
    <Hero {...common} illustration={<Illustration isolated />} layout="background" height="viewport" mobileOrder="illustration-first" illustrationSize="sm"
      title="Интернационализация пользовательского пространства" />
  </Container>,
}

export const RightToLeft: Story = {
  render: () => <Hero {...common} dir="rtl" layout="split" illustrationSide="start"
    mobileOrder="content-first" illustration={<Illustration isolated />} />,
}
