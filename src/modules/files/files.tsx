import { Range } from '../shared/range'
import { CloudUpload, FileText, ArrowUpAZ } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '../../ui/primitives/actions/button'
import { Dialog, DialogContent, DialogTitle } from '../../ui/primitives/overlays/dialog'
import { FileQueue, useUploadItems } from './queue'
type Picker = { onFiles: (files: File[]) => void; accept?: string; multiple?: boolean; label?: string }
export function FilePicker({ onFiles, accept, multiple = true, label = 'Выбрать файлы' }: Picker) {
  return (
    <label className="ui-raised inline-flex rounded-full bg-control px-4 py-2 cursor-pointer focus-within:outline-2">
      {label}
      <input
        className="sr-only"
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
    </label>
  )
}
export function Dropzone({ children, ...props }: Picker & { children?: ReactNode }) {
  const [drag, highlight] = useState(false)
  return (
    <div
      data-drag={drag}
      onDragEnter={() => highlight(true)}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) highlight(false)
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        highlight(false)
        props.onFiles(Array.from(e.dataTransfer.files).slice(0, props.multiple === false ? 1 : undefined))
      }}
      className="ui-drop"
    >
      <CloudUpload size={30} strokeWidth={1.6} />
      <FilePicker {...props} />
      {children ?? 'или перетащите файлы сюда'}
    </div>
  )
}
export function FilePreview({ file }: { file: File }) {
  const [src, set] = useState('')
  useEffect(() => {
    const url = URL.createObjectURL(file)
    queueMicrotask(() => set(url))
    return () => URL.revokeObjectURL(url)
  }, [file])
  if (!src) return null
  if (file.type.startsWith('image/'))
    return <img src={src} alt={file.name} className="w-full object-contain" />
  if (file.type.startsWith('video/'))
    return <video controls playsInline className="max-h-[65dvh]" aria-label={file.name} src={src} />
  if (file.type.startsWith('audio/')) return <audio controls aria-label={file.name} src={src} />
  return (
    <p>
      {file.name} · {file.type} · {file.size} Б
    </p>
  )
}
export function FileViewer({
  queue,
  id,
  onSelect,
}: {
  queue: FileQueue
  id?: string
  onSelect: (id?: string) => void
}) {
  const items = useUploadItems(queue),
    i = items.findIndex((r) => r.id === id)
  const [zoom, set] = useState(1)
  const row = items[i]
  return (
    <Dialog
      open={!!row}
      onOpenChange={(open) => {
        if (!open) onSelect()
      }}
    >
      <DialogContent>
        <DialogTitle>{row?.file.name}</DialogTitle>
        {row && (
          <div className="overflow-auto">
            <div style={{ width: zoom * 100 + '%' }}>
              <FilePreview key={row.id} file={row.file} />
            </div>
          </div>
        )}
        <div className="ui-module ui-tools">
          <Button disabled={i <= 0} onClick={() => onSelect(items[i - 1].id)}>
            Назад
          </Button>
          {row?.file.type.startsWith('image/') && (
            <Range
              min={1}
              max={4}
              step={0.25}
              value={zoom}
              aria-label="Масштаб"
              onChange={(e) => set(+e.target.value)}
            />
          )}
          <Button disabled={i >= items.length - 1} onClick={() => onSelect(items[i + 1].id)}>
            Далее
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
const labels = {
  local: 'Выбран',
  done: 'Готов',
  sending: 'Отправка',
  paused: 'Пауза',
  queued: 'В очереди',
  error: 'Ошибка',
  cancelled: 'Отменён',
}
export function FileList({ queue }: { queue: FileQueue }) {
  const rows = useUploadItems(queue)
  const [id, select] = useState<string>()
  return (
    <>
      <ul>
        {rows.map((r, i) => (
          <li
            className="flex flex-wrap items-center gap-2 py-2"
            key={r.id}
            draggable
            onDragStart={(e) => e.dataTransfer.setData('text/plain', r.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => queue.move(e.dataTransfer.getData('text/plain'), i)}
          >
            <Button
              variant="ghost"
              className="max-w-full min-w-0"
              title={r.file.name}
              onClick={() => select(r.id)}
            >
              <FileText />
              <span className="truncate">{r.file.name}</span>
            </Button>
            <small>
              {new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(r.file.size / 1024)} КБ
            </small>
            <span role="status">{r.error || labels[r.state]}</span>
            {r.state === 'sending' && (
              <progress aria-label={r.file.name} value={r.total ? r.sent : undefined} max={r.total} />
            )}
            {queue.canPause(r) && <Button onClick={() => queue.stop(r.id, true)}>Пауза</Button>}
            {['sending', 'queued', 'paused'].includes(r.state) && (
              <Button variant="ghost" onClick={() => queue.stop(r.id)}>
                Отменить
              </Button>
            )}
            {['paused', 'cancelled', 'error'].includes(r.state) && (
              <Button onClick={() => queue.retry(r.id)}>
                {r.state === 'paused' ? 'Продолжить' : 'Повторить'}
              </Button>
            )}
            {r.state === 'error' && r.checkpoint && (
              <Button onClick={() => queue.retry(r.id, true)}>Заново</Button>
            )}
            <Button variant="ghost" aria-label="Выше" disabled={!i} onClick={() => queue.move(r.id, i - 1)}>
              ↑
            </Button>
            <Button
              variant="ghost"
              aria-label="Ниже"
              disabled={i === rows.length - 1}
              onClick={() => queue.move(r.id, i + 1)}
            >
              ↓
            </Button>
            <Button variant="ghost" onClick={() => queue.remove(r.id)}>
              Удалить
            </Button>
          </li>
        ))}
      </ul>
      <FileViewer queue={queue} id={id} onSelect={select} />
    </>
  )
}
export function UploadQueue({ queue }: { queue: FileQueue }) {
  const rows = useUploadItems(queue)
  const [errors, set] = useState<string[]>([])
  return (
    <div className="ui-module grid grid-cols-1 gap-3">
      <Dropzone onFiles={(files) => set(queue.add(files).map((r) => r.file.name + ' — ' + r.reason))} />
      <div role="alert">{errors.join(', ')}</div>
      {rows.length > 1 && (
        <Button className="justify-self-end" variant="ghost" onClick={queue.sort}>
          <ArrowUpAZ />
          По имени
        </Button>
      )}{' '}
      <FileList queue={queue} />
    </div>
  )
}
