import type { Meta, StoryObj } from '@storybook/react-vite'
import { Navigation } from './index'

const { Tabs, TabsList, TabsTrigger, TabsContent } = Navigation

const meta = {
  title: 'Components/Navigation/Tabs',
  component: Tabs,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Tabs>
export default meta
type Story = StoryObj<typeof meta>

export const Swipe: Story = {
  render: () => (
    <Tabs defaultValue="overview" className="max-w-xl">
      <TabsList aria-label="Разделы">
        <TabsTrigger value="overview">Обзор</TabsTrigger>
        <TabsTrigger value="activity">Активность</TabsTrigger>
        <TabsTrigger value="settings">Настройки</TabsTrigger>
        <TabsTrigger value="archive" disabled>Архив</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="ui-card-surface p-6">Обзор рабочего пространства</TabsContent>
      <TabsContent value="activity" className="ui-card-surface p-6">Последние действия</TabsContent>
      <TabsContent value="settings" className="ui-card-surface p-6">Настройки рабочего пространства</TabsContent>
      <TabsContent value="archive">Архив</TabsContent>
    </Tabs>
  ),
}
