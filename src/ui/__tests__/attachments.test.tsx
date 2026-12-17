import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Files, type FileItem, type SavedFile } from '../components/Files'
import { webUrl } from '../components/Files/FileCollection'
import { FileQueue } from '../components/Files/queue'

const saved: SavedFile[] = [
  { type: 'asset', asset: { id: 'doc', name: 'Report.pdf', mime: 'application/pdf', bytes: 2048, url: '/report.pdf' } },
  { type: 'link', id: 'link', title: 'Reference', url: 'https://example.com/' },
  { type: 'asset', asset: { id: 'photo', name: 'Photo.jpg', mime: 'image/jpeg', bytes: 2048, url: '/photo.jpg' } },
]
const file = (name = 'note.txt', type = 'text/plain') => new File(['hello'], name, { type })
let revoke: ReturnType<typeof vi.fn>
beforeEach(() => {
  let index = 0
  revoke = vi.fn()
  vi.stubGlobal('URL', Object.assign(class extends URL {}, {
    createObjectURL: vi.fn(() => 'blob:http://localhost/' + ++index),
    revokeObjectURL: revoke,
  }))
})
afterEach(() => vi.unstubAllGlobals())

describe('Files', () => {
  it('opens the source menu beside photos and offers direct microphone access', async () => {
    const queue = new FileQueue(undefined, { maxBytes: 2048, maxCount: 3 })
    render(<Files queue={queue} initialItems={saved} />)
    expect(screen.getByText('До 2 КБ на файл · Можно добавить ещё 3')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Добавить вложение' }))
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Фото' }))
    expect(await screen.findByRole('region', { name: 'Запись медиа' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Отменить запись' }))
    fireEvent.click(screen.getByRole('button', { name: 'Диктовка' }))
    expect(await screen.findByRole('region', { name: 'Запись медиа' })).toBeInTheDocument()
  })

  it('navigates media only and resets the zoom', async () => {
    const second: SavedFile = { type: 'asset', asset: {
      id: 'next', name: 'Next.jpg', mime: 'image/jpeg', bytes: 42, url: '/next.jpg',
    } }
    render(<Files queue={new FileQueue()} initialItems={[...saved, second]} />)
    fireEvent.click(screen.getByLabelText(/^Открыть: Photo\.jpg,/))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByLabelText('Увеличить'))
    expect(dialog).toHaveTextContent('150%')
    fireEvent.keyDown(dialog, { key: 'ArrowRight' })
    expect(dialog).toHaveTextContent('100%')
    expect(dialog).toHaveTextContent('2 / 2')
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', '/next.jpg')
  })

  it('limits addition controls to configured actions', () => {
    const { rerender } = render(<Files queue={new FileQueue()} actions={['audio']} />)
    expect(screen.getByRole('button', { name: 'Диктовка' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Перетащите/ })).not.toBeInTheDocument()
    rerender(<Files queue={new FileQueue()} actions={[]} />)
    expect(screen.queryByRole('button', { name: 'Диктовка' })).not.toBeInTheDocument()
  })

  it('validates web links', () => {
    expect(webUrl('example.com/path')).toBe('https://example.com/path')
    expect(webUrl('http://example.com')).toBe('http://example.com/')
    expect(webUrl('javascript:alert(1)')).toBeUndefined()
    expect(webUrl('https://user:pass@example.com')).toBeUndefined()
    expect(webUrl('')).toBeUndefined()
  })

  it('renders saved items, previews, and removes without deleting server resources', async () => {
    const queue = new FileQueue()
    const changed = vi.fn()
    render(<Files queue={queue} initialItems={saved} onChange={changed} />)
    expect(screen.getByRole('link', { name: 'Reference' })).toHaveAttribute('target', '_blank')
    fireEvent.click(screen.getByRole('button', { name: /^Открыть: Photo\.jpg,/ }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(within(screen.getByRole('dialog')).getByRole('img')).toHaveAttribute('src', '/photo.jpg')
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }))
    fireEvent.click(screen.getByRole('button', { name: 'Удалить: Report.pdf' }))
    await waitFor(() => expect(changed).toHaveBeenLastCalledWith(saved.slice(1)))
  })

  it('adds files, shows rejected files, and keeps mixed order on removal', async () => {
    const queue = new FileQueue(undefined, { maxCount: 1 })
    const changed = vi.fn()
    const { container, unmount } = render(<Files queue={queue} initialItems={saved} onChange={changed} />)
    const input = container.querySelector('input[type=file]')!
    fireEvent.change(input, { target: { files: [file(), file('extra.txt')] } })
    expect(await screen.findByText(/extra.txt — Число файлов/)).toBeInTheDocument()
    expect(queue.snapshot()).toHaveLength(1)
    await waitFor(() => expect(changed).toHaveBeenCalled())
    const entries = changed.mock.lastCall?.[0] as FileItem[]
    expect(entries.map((entry) => entry.type)).toEqual(['asset', 'link', 'asset', 'file'])
    fireEvent.click(screen.getByRole('button', { name: 'Удалить: note.txt' }))
    expect(queue.snapshot()).toHaveLength(0)
    unmount()
    expect(revoke).toHaveBeenCalled()
  })

  it('adds and edits links, rejects unsafe URLs and moves items via the actions menu', async () => {
    const queue = new FileQueue()
    const changed = vi.fn()
    render(<Files queue={queue} initialItems={saved} onChange={changed} />)
    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }))
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Веб-ссылка' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText('Адрес'), { target: { value: 'javascript:alert(1)' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Добавить' }))
    expect(within(dialog).getByRole('alert')).toBeInTheDocument()
    fireEvent.change(within(dialog).getByLabelText('Адрес'), { target: { value: 'example.org' } })
    fireEvent.change(within(dialog).getByLabelText('Название'), { target: { value: 'New link' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Добавить' }))
    expect(await screen.findByRole('link', { name: 'New link' })).toHaveAttribute('href', 'https://example.org/')
    fireEvent.click(screen.getByRole('button', { name: 'Действия: New link' }))
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Выше' }))
    await waitFor(() => {
      const entries = changed.mock.lastCall?.[0] as FileItem[]
      expect(entries[2]).toMatchObject({ type: 'link', title: 'New link' })
    })
    fireEvent.click(screen.getByRole('button', { name: 'Действия: New link' }))
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Изменить ссылку' }))
    const edit = await screen.findByRole('dialog')
    fireEvent.change(within(edit).getByLabelText('Название'), { target: { value: 'Edited' } })
    fireEvent.click(within(edit).getByRole('button', { name: 'Сохранить' }))
    expect(await screen.findByRole('link', { name: 'Edited' })).toBeInTheDocument()
  })

  it('notifies state transitions without notifying byte progress', async () => {
    let report: (sent: number, total?: number) => void = () => {}
    let finish: () => void = () => {}
    const queue = new FileQueue({ upload: (f, ctx) => {
      report = ctx.report
      return new Promise((resolve) => {
        finish = () => resolve({ id: 'remote', name: f.name, mime: f.type, bytes: f.size, url: '/remote' })
      })
    } })
    const changed = vi.fn()
    render(<Files queue={queue} onChange={changed} />)
    act(() => { queue.add([file()]) })
    await waitFor(() => expect(changed).toHaveBeenCalled())
    const calls = changed.mock.calls.length
    act(() => report(2, 5))
    expect(changed).toHaveBeenCalledTimes(calls)
    await act(async () => finish())
    await waitFor(() => expect(changed.mock.lastCall?.[0][0].item.state).toBe('done'))
    queue.dispose()
  })

  it('keeps previews available when disabled and prevents changes', () => {
    render(<Files queue={new FileQueue()} initialItems={saved} disabled />)
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Удалить: Report.pdf' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Report.pdf' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Скачать' })).toHaveAttribute('href', '/report.pdf')
  })
})
