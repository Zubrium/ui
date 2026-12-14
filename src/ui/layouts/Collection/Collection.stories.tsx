import { Sunrise, Sun, Sunset, Moon, FileText } from 'lucide-react'
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { Collection, type LoadPage } from './index'

const meta: Meta = { title: 'Layouts/Collection', parameters: { layout: 'padded' } }
export default meta
type Story = StoryObj<typeof meta>

const items = Array.from({ length: 10_000 }, (_, i) => `Документ № ${i + 1}`)
const slideIcons: Record<string, typeof Sun> = { Утро: Sunrise, День: Sun, Вечер: Sunset, Ночь: Moon }
const renderItem = (text: string) => (
  <div className="flex items-center gap-3 px-4 py-3 text-sm">
    <FileText size={17} className="text-muted-foreground" />
    {text}
  </div>
)
const getKey = (text: string) => text
const loadPage: LoadPage<string> = async ({ mode, ...query }) => {
  if (mode !== 'cursor') throw Error('Ожидался курсорный запрос')
  const n = 'cursor' in query ? Number(query.cursor ?? 0) : 0
  return {
    mode: 'cursor',
    items: items.slice(n, n + 12),
    nextCursor: n < 48 ? String(n + 12) : null,
    previousCursor: null,
  }
}

export const Grid: Story = {
  render: () => (
    <Collection
      view="grid"
      aria-label="Документы"
      items={items.slice(0, 6)}
      getKey={getKey}
      renderItem={renderItem}
    />
  ),
}

export const Slides: Story = {
  render: () => (
    <Collection
      view="carousel"
      aria-label="Периоды"
      items={['Утро', 'День', 'Вечер', 'Ночь']}
      getKey={getKey}
      carousel={{ loop: false, visible: 1 }}
      renderItem={(text) => {
        const Icon = slideIcons[text] ?? Sun
        return (
          <div className="grid h-56 content-center justify-items-center gap-3 text-3xl font-semibold">
            <Icon size={56} strokeWidth={1.4} />
            {text}
          </div>
        )
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: 'Далее' }, { timeout: 5000 }))
    await expect(canvas.getByRole('button', { name: 'Слайд 2' })).toHaveAttribute('aria-pressed', 'true')
  },
}

export const Infinite: Story = {
  render: () => (
    <Collection
      view="list"
      aria-label="Загружаемые документы"
      source={{ mode: 'cursor', loadPage, queryKey: 'items' }}
      getKey={getKey}
      renderItem={renderItem}
    />
  ),
}

export const Virtual: Story = {
  render: () => (
    <Collection
      view="list"
      aria-label="Большой список документов"
      items={items}
      virtual={{ height: 420, estimate: 48, overscan: 5 }}
      renderItem={renderItem}
      getKey={getKey}
    />
  ),
}

export const RemotePages: Story = {
  render: function Example() {
    const [page, setPage] = useState(1)
    return (
      <Collection
        view="grid"
        aria-label="Страницы результатов"
        source={{
          mode: 'page',
          page,
          pageSize: 5,
          queryKey: 'results',
          loadPage: async () => ({
            mode: 'page',
            total: items.length,
            items: items.slice((page - 1) * 5, page * 5),
            hasNext: page * 5 < items.length,
          }),
          onPageChange: setPage,
        }}
        getKey={getKey}
        renderItem={renderItem}
      />
    )
  },
}

export const LocalPagination: Story = {
  render: function Example() {
    const [page, setPage] = useState(1)
    return (
      <Collection
        view="list"
        aria-label="Постраничный список"
        items={items.slice(0, 25)}
        pagination={{ page, pageSize: 5, onPageChange: setPage }}
        getKey={getKey}
        renderItem={renderItem}
      />
    )
  },
}
