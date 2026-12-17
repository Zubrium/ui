import { useState } from 'react'
import { Files, useFileQueue, type FileItem, type SavedFile } from './index'
import landscape from '../../../stories/fixtures/landscape-640.jpeg'
import portrait from '../../../stories/fixtures/portrait-640.jpeg'
import detail from '../../../stories/fixtures/landscape-320.jpeg'
import video from '../../../stories/fixtures/sample.mp4'
import audio from '../../../stories/fixtures/tone.mp3'
import type { UploadAdapter } from './index'

export default { title: 'Components/Files' }

const saved: SavedFile[] = [
  { type: 'asset', asset: { id: 'notes', name: 'Заметки.txt', mime: 'text/plain', bytes: 42, url: 'data:text/plain,Project%20notes' } },
  { type: 'link', id: 'reference', title: 'Материалы проекта', url: 'https://example.com' },
  { type: 'asset', asset: { id: 'audio', name: 'Аудиозаметка.mp3', mime: 'audio/mpeg', bytes: 12000, url: audio } },
  { type: 'asset', asset: { id: 'photo1', name: 'Пейзаж.jpeg', mime: 'image/jpeg', bytes: 103000, url: landscape } },
  { type: 'asset', asset: { id: 'photo2', name: 'Портрет.jpeg', mime: 'image/jpeg', bytes: 58000, url: portrait } },
  { type: 'asset', asset: { id: 'photo3', name: 'Детали.jpeg', mime: 'image/jpeg', bytes: 82000, url: detail } },
  { type: 'asset', asset: { id: 'video', name: 'Видео.mp4', mime: 'video/mp4', bytes: 450000, url: video } },
]

const upload: UploadAdapter['upload'] = async (file, context) => {
  for (let step = 1; step <= 10; step++) {
    await new Promise((resolve) => setTimeout(resolve, 200))
    context.signal.throwIfAborted()
    context.report(file.size * step / 10, file.size)
    context.saveCheckpoint(String(step))
  }
  return { id: context.requestId, name: file.name, mime: file.type, bytes: file.size, url: '/demo/' + context.requestId }
}
const adapter: UploadAdapter = { upload, resume: upload }

export const Mixed = {
  render: function Example() {
    const queue = useFileQueue(adapter, { maxCount: 10, maxBytes: 50 * 1024 * 1024 })
    return <div className="max-w-2xl"><Files queue={queue} initialItems={saved} /></div>
  },
}

export const Empty = {
  render: function Example() {
    const queue = useFileQueue()
    const [items, setItems] = useState<readonly FileItem[]>([])
    return <div className="grid max-w-xl gap-3">
      <Files queue={queue} onChange={setItems} />
      <small role="status">Вложений в форме: {items.length}</small>
    </div>
  },
}

export const UploadStates = {
  render: function Example() {
    const queue = useFileQueue({
      upload: async (file, context) => {
        for (let step = 1; step <= 10; step++) {
          await new Promise((resolve) => setTimeout(resolve, 300))
          context.signal.throwIfAborted()
          context.report(file.size * step / 10, file.size)
          if (step === 5 && file.name.includes('error')) throw Error('Нет соединения')
        }
        return { id: context.requestId, name: file.name, mime: file.type, bytes: file.size, url: '/demo' }
      },
    })
    return <div className="grid gap-3">
      <button type="button" onClick={() => queue.add([
        new File(['report'], 'Отчёт.txt', { type: 'text/plain' }),
        new File(['error'], 'error.txt', { type: 'text/plain' }),
      ])}>Добавить примеры загрузки</button>
      <Files queue={queue} />
    </div>
  },
}

export const Recording = {
  render: function Example() {
    const queue = useFileQueue()
    return <div className="max-w-2xl"><Files queue={queue} actions={['audio', 'video', 'photo']} /></div>
  },
}
