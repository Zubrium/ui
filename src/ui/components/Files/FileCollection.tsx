import {
  ChevronLeft, ChevronRight, Minus, ArrowDown, ArrowUp, Camera, Check, CloudUpload, Download, ExternalLink, File, FileText, GripVertical, Image as ImageIcon,
  Link as LinkIcon, Mic, Monitor, MoreHorizontal, Plus, Video, X,
} from 'lucide-react'
import { Fragment, useLayoutEffect, useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react'
import { Button, ButtonLink } from '../../primitives/actions/button'
import { Dialog, DialogContent, DialogTitle } from '../Overlay/dialog'
import { Menu } from '../Menu'
import type { Asset } from '../shared/contracts'
import { MediaCapture, type CaptureKind } from './capture'
import { AttachmentPreview, formatBytes, InlineAudio, uploadStateLabels, useObjectUrl } from './attachment-media'
import { type FileQueue, type UploadItem, useUploadItems } from './queue'

export type FileLink = { type: 'link'; id: string; url: string; title: string }
export type SavedFile = { type: 'asset'; asset: Asset } | FileLink
export type FileItem = { type: 'file'; item: UploadItem } | SavedFile
export type FileAction = 'file' | 'photo' | 'audio' | 'video' | 'screen' | 'link'
export type FilesProps = {
  capture?: { maxSeconds?: number; videoAudio?: boolean; quality?: 480 | 720 | 1080 }
  actions?: readonly FileAction[]
  queue: FileQueue
  initialItems?: readonly SavedFile[]
  onChange?: (items: readonly FileItem[]) => void
  disabled?: boolean
}

const defaultActions: readonly FileAction[] = ['file', 'photo', 'audio', 'video', 'screen', 'link']
const dragType = 'application/x-zubrium-attachment'
const keyOf = (entry: FileItem) =>
  entry.type === 'file' ? 'file:' + entry.item.id :
    entry.type === 'asset' ? 'asset:' + entry.asset.id : 'link:' + entry.id

/** Accept web URLs only. Bare host names are opened over HTTPS. */
export function webUrl(value: string) {
  const text = value.trim()
  if (!text || (/^[a-z][a-z\d+.-]*:/i.test(text) && !/^https?:\/\//i.test(text))) return undefined
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text)
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) return undefined
    return url.href
  } catch {
    return undefined
  }
}

function details(entry: Exclude<FileItem, FileLink>) {
  return entry.type === 'file'
    ? { name: entry.item.file.name, mime: entry.item.file.type, bytes: entry.item.file.size }
    : entry.asset
}

function EntrySource({ entry, children }: {
  entry: Exclude<FileItem, FileLink>
  children: (src?: string) => React.ReactNode
}) {
  const file = entry.type === 'file' ? entry.item.file : undefined
  const local = useObjectUrl(file)
  return children(local ?? (entry.type === 'asset' ? entry.asset.url : undefined))
}

function LinkDialog({ link, onSave, onClose, focus }: {
  link?: FileLink
  onSave: (url: string, title: string) => void
  onClose: () => void
  focus: React.RefObject<HTMLElement | null>
}) {
  const [url, setUrl] = useState(link?.url ?? '')
  const [title, setTitle] = useState(link?.title ?? '')
  const [error, setError] = useState('')
  function submit(e: FormEvent) {
    e.preventDefault()
    const normalized = webUrl(url)
    if (!normalized) { setError('Введите корректную ссылку HTTP или HTTPS.'); return }
    onSave(normalized, title.trim() || new URL(normalized).hostname)
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent finalFocus={focus}>
        <DialogTitle>{link ? 'Изменить ссылку' : 'Добавить веб-ссылку'}</DialogTitle>
        <form className="ui-attachment-form" onSubmit={submit}>
          <label>Адрес<input value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" required placeholder="https://example.com" /></label>
          <label>Название<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Необязательно" /></label>
          {error && <span role="alert">{error}</span>}
          <div className="ui-tools">
            <Button type="submit">{link ? 'Сохранить' : 'Добавить'}</Button>
            <Button type="button" variant="neutral" onClick={onClose}>Отмена</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function Files({ capture: captureOptions, actions = defaultActions, queue, initialItems = [], onChange, disabled = false }: FilesProps) {
  const files = useUploadItems(queue)
  const { maxBytes, maxCount, accept } = queue.getLimits()
  const hint = [
    maxBytes != null && Number.isFinite(maxBytes) && 'До ' + formatBytes(maxBytes) + ' на файл',
    maxCount != null && Number.isFinite(maxCount) && 'Можно добавить ещё ' + Math.max(0, maxCount - files.length),
  ].filter(Boolean).join(' · ')
  const [saved, setSaved] = useState<readonly SavedFile[]>(() => {
    const seen = new Set<string>()
    return initialItems.filter((entry) => {
      const key = keyOf(entry)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  })
  const [order, setOrder] = useState<string[]>(() => initialItems.map(keyOf))
  const [capture, setCapture] = useState<CaptureKind>()
  const [linkEditor, setLinkEditor] = useState<string>()
  const [preview, selectPreview] = useState<string>()
  const [open, setOpen] = useState(false)
  const [scale, zoom] = useState(1)
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null)
  useEffect(() => {
    const canvas = viewport?.firstElementChild
    if (!viewport || !canvas || !window.ResizeObserver) return
    const observer = new ResizeObserver(() => {
      viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2
      viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [viewport])
  const opener = useRef<HTMLElement | null>(null)
  function setPreview(key?: string) {
    if (key) {
      if (!open) opener.current = document.activeElement as HTMLElement
      selectPreview(key)
      zoom(1)
      setActiveAudio(undefined)
    }
    setOpen(!!key)
  }
  const [activeAudio, setActiveAudio] = useState<string>()
  const [errors, setErrors] = useState<string[]>([])
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const entries = useMemo(() => {
    const all: FileItem[] = [...saved, ...files.map((item): FileItem => ({ type: 'file', item }))]
    const byKey = new Map(all.map((entry) => [keyOf(entry), entry]))
    const result: FileItem[] = []
    for (const key of order) {
      const entry = byKey.get(key)
      if (entry) { result.push(entry); byKey.delete(key) }
    }
    return [...result, ...byKey.values()]
  }, [saved, files, order])
  // Progress updates render the rows without notifying the form on every byte.
  const signature = JSON.stringify(entries.map((entry) => entry.type === 'file'
    ? [keyOf(entry), entry.item.state, entry.item.asset, entry.item.error]
    : entry))
  const lastSignature = useRef(signature)
  useEffect(() => {
    if (signature !== lastSignature.current) {
      lastSignature.current = signature
      onChange?.(entries)
    }
  }, [signature, entries, onChange])

  function addFiles(incoming: File[]) {
    if (disabled || !incoming.length) return
    const rejected = queue.add(incoming)
    setErrors(rejected.map(({ file, reason }) => `${file.name} — ${reason}`))
  }
  const list = useRef<HTMLOListElement>(null)
  const before = useRef<Map<string, DOMRect> | null>(null)
  const [dragged, setDragged] = useState<string>()
  const [over, setOver] = useState<string>()
  useLayoutEffect(() => {
    const positions = before.current
    if (!positions || !list.current) return
    before.current = null
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const el of Array.from(list.current.querySelectorAll<HTMLElement>('[data-file-key]'))) {
      const previous = positions.get(el.dataset.fileKey!)
      if (!previous) continue
      const next = el.getBoundingClientRect()
      const x = previous.x - next.x, y = previous.y - next.y
      if ((x || y) && typeof el.animate === 'function') el.animate(
        [{ transform: `translate(${x}px,${y}px)` }, { transform: 'translate(0,0)' }],
        { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' },
      )
    }
  }, [order])
  function move(key: string, target: number) {
    if (disabled) return
    const keys = entries.map(keyOf)
    const index = keys.indexOf(key)
    if (index < 0 || target < 0 || target >= keys.length || index === target) return
    before.current = new Map(Array.from(list.current?.querySelectorAll<HTMLElement>('[data-file-key]') ?? [])
      .map(el => [el.dataset.fileKey!, el.getBoundingClientRect()]))
    keys.splice(target, 0, ...keys.splice(index, 1))
    setOrder(keys)
  }
  function remove(entry: FileItem) {
    if (disabled) return
    if (entry.type === 'file') queue.remove(entry.item.id)
    else setSaved((items) => items.filter((item) => keyOf(item) !== keyOf(entry)))
    if (preview === keyOf(entry)) setPreview(undefined)
  }
  function saveLink(url: string, title: string) {
    if (linkEditor && linkEditor !== 'new') {
      setSaved((items) => items.map((item) =>
        item.type === 'link' && keyOf(item) === linkEditor ? { ...item, url, title } : item))
    } else {
      const entry: FileLink = { type: 'link', id: crypto.randomUUID(), url, title }
      setSaved((items) => [...items, entry])
      // New links follow the current files, including files added outside this component.
      setOrder([...entries.map(keyOf), keyOf(entry)])
    }
    setLinkEditor(undefined)
  }
  const selected = entries.find((entry) => keyOf(entry) === preview)
  const gallery = entries.filter(entry => entry.type !== 'link' && /^(image|video)\//.test(details(entry).mime))
  const position = gallery.findIndex(entry => keyOf(entry) === preview)
  const visual = position >= 0
  function navigate(step: number) {
    const next = gallery[position + step]
    if (next) setPreview(keyOf(next))
  }
  const editedLink = saved.find((entry): entry is FileLink =>
    entry.type === 'link' && keyOf(entry) === linkEditor)
  function dropFiles(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    if (!disabled && actions.includes('file') && !e.dataTransfer.types.includes(dragType)) addFiles(Array.from(e.dataTransfer.files))
  }

  function addMenu(tile: boolean) {
    return (
        <Menu>
          <Menu.Trigger render={tile ?
            <button type="button" className="ui-attachment-more" aria-label="Добавить вложение" title="Добавить вложение" disabled={disabled} /> :
            <Button ref={addButton} variant="neutral" size="sm" disabled={disabled} />}>
            <Plus />{!tile && 'Добавить'}
          </Menu.Trigger>
          <Menu.Content>
            {actions.includes('file') && <Menu.Item onClick={() => input.current?.click()}><File /> Файл</Menu.Item>}
            {actions.includes('photo') && <Menu.Item onClick={() => setCapture('photo')}><Camera /> Фото</Menu.Item>}
            {actions.includes('audio') && <Menu.Item onClick={() => setCapture('audio')}><Mic /> Аудио</Menu.Item>}
            {actions.includes('video') && <Menu.Item onClick={() => setCapture('video')}><Video /> Видео</Menu.Item>}
            {actions.includes('screen') && <Menu.Item onClick={() => setCapture('screen')}><Monitor /> Запись экрана</Menu.Item>}
            {actions.includes('link') && <Menu.Item onClick={() => setLinkEditor('new')}><LinkIcon /> Веб-ссылка</Menu.Item>}
          </Menu.Content>
        </Menu>
    )
  }
  const lastPhoto = entries.findLastIndex(entry => entry.type !== 'link' && details(entry).mime.startsWith('image/'))
  return (
    <section className="ui-module ui-attachments" aria-label="Вложения">
      {actions.length > 0 && <div
        className="ui-attachment-drop"
        data-drag={dragging}
        onDragOver={(e) => {
          if (!disabled && actions.includes('file') && e.dataTransfer.types.includes('Files')) { e.preventDefault(); setDragging(true) }
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
        }}
        onDrop={dropFiles}
      >
        {actions.includes('file') && <button type="button" className="ui-attachment-browse" disabled={disabled} onClick={() => input.current?.click()}>
          <span><CloudUpload size={19} aria-hidden="true" /> Перетащите или выберите файлы</span>
          {hint && <small>{hint}</small>}
        </button>}
        <div className="ui-attachment-sources">
          {actions.length > 0 && addMenu(false)}

        </div>
        <input ref={input} type="file" accept={accept?.join(",")} multiple={maxCount !== 1} hidden disabled={disabled} onChange={(e) => {
          addFiles(Array.from(e.target.files ?? []))
          e.target.value = ''
        }} />
      </div>}
      {actions.some(action => ['audio', 'video', 'photo'].includes(action)) && !capture && (
        <div className="ui-capture-launchers" aria-label="Создать медиа">
          {actions.includes('audio') && <Button variant="neutral" size="sm" disabled={disabled} onClick={() => setCapture('audio')}><Mic /> Диктовка</Button>}
          {actions.includes('video') && <Button variant="neutral" size="sm" disabled={disabled} onClick={() => setCapture('video')}><Video /> Видеокружок</Button>}
          {actions.includes('photo') && <Button variant="neutral" size="sm" disabled={disabled} onClick={() => setCapture('photo')}><Camera /> Камера</Button>}
        </div>
      )}
      {capture && (
        <MediaCapture key={capture} initialKind={capture} {...captureOptions} onCancel={() => setCapture(undefined)} onFile={(file) => {
          addFiles([file])
          setCapture(undefined)
        }} />
      )}
      {errors.length > 0 && <div role="alert" className="ui-attachment-errors">{errors.map((error, i) => <div key={i}>{error}</div>)}</div>}
      {entries.length > 0 && (
        <div className="ui-attachment-body">
          <header className="ui-tools"><strong>Вложения</strong><small>{entries.length}</small></header>
          <ol ref={list} className="ui-attachment-list">
            {entries.map((entry, index) => {
              const key = keyOf(entry)
              const mime = entry.type === 'link' ? '' : details(entry).mime
              return (
                <Fragment key={key}>
                <li draggable={!disabled}
                  onDragStart={e => {
                    if (disabled || (e.target as HTMLElement).closest('button:not(.ui-attachment-image),a,input,audio,video')) {
                      e.preventDefault()
                      return
                    }
                    setDragged(key)
                    e.dataTransfer.setData(dragType, key)
                    e.dataTransfer.effectAllowed = 'move'
                    const box = e.currentTarget.getBoundingClientRect()
                    e.dataTransfer.setDragImage(e.currentTarget, e.clientX - box.left, e.clientY - box.top)
                  }}
                  data-file-key={key} data-dragging={dragged === key} data-drop-target={over === key && dragged !== key}
                  onDragEnd={() => { setDragged(undefined); setOver(undefined) }}
                  onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(undefined) }}
                  className={mime.startsWith('image/') ? 'ui-attachment-tile' : 'ui-attachment-row'}
                  onDragOver={(e) => { if (!disabled && e.dataTransfer.types.includes(dragType)) {
                    e.preventDefault()
                    e.dataTransfer.dropEffect = 'move'
                    setOver(key)
                  } }}
                  onDrop={(e) => {
                    if (!e.dataTransfer.types.includes(dragType)) return
                    e.preventDefault()
                    e.stopPropagation()
                    move(e.dataTransfer.getData(dragType), index)
                    setDragged(undefined)
                    setOver(undefined)
                  }}>
                  <FileRow {...{ entry, queue, disabled }} active={activeAudio === key}
                    onPlay={() => setActiveAudio(key)} onPreview={() => setPreview(key)}
                    onEdit={() => setLinkEditor(key)} onRemove={() => remove(entry)}
                    onMoveUp={index > 0 ? () => move(key, index - 1) : undefined}
                    onMoveDown={index < entries.length - 1 ? () => move(key, index + 1) : undefined}
                  />
                </li>
                {index === lastPhoto && !disabled && actions.length > 0 && <li>{addMenu(true)}</li>}
                </Fragment>
              )
            })}
          </ol>
        </div>
      )}
      {linkEditor && <LinkDialog key={linkEditor} link={editedLink} onSave={saveLink} onClose={() => setLinkEditor(undefined)} focus={addButton} />}
      <Dialog open={open && !!selected} onOpenChange={setOpen}>
        {selected && selected.type !== 'link' && (
          <DialogContent className={visual ? 'ui-file-viewer' : 'ui-file-info'}
            finalFocus={() => opener.current?.isConnected ? opener.current : addButton.current}
            onKeyDown={e => {
              if (!visual || e.target instanceof HTMLVideoElement || e.altKey || e.metaKey || e.ctrlKey) return
              if (e.key === 'ArrowLeft') navigate(-1)
              else if (e.key === 'ArrowRight') navigate(1)
              else return
              e.preventDefault()
            }}>
            <DialogTitle className="truncate">{details(selected).name}</DialogTitle>
            <EntrySource key={preview} entry={selected}>{src => visual ? (
              <div ref={setViewport} className="ui-file-stage" key={preview}>
                <div style={{ width: scale * 100 + '%', height: scale * 100 + '%' }}>
                  {src && <AttachmentPreview src={src} {...details(selected)} />}
                </div>
              </div>
            ) : <AttachmentPreview src={src} {...details(selected)} />}</EntrySource>
            {visual && <div className="ui-file-controls">
              <Button variant="ghost" size="icon-sm" aria-label="Назад" disabled={!position} onClick={() => navigate(-1)}><ChevronLeft /></Button>
              <span role="status">{position + 1} / {gallery.length}</span>
              <Button variant="ghost" size="icon-sm" aria-label="Далее" disabled={position === gallery.length - 1} onClick={() => navigate(1)}><ChevronRight /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Уменьшить" disabled={scale <= 1} onClick={() => zoom(scale - 0.5)}><Minus /></Button>
              <Button variant="neutral" size="sm" aria-label="Сбросить масштаб" onClick={() => zoom(1)}>{scale * 100}%</Button>
              <Button variant="ghost" size="icon-sm" aria-label="Увеличить" disabled={scale >= 4} onClick={() => zoom(scale + 0.5)}><Plus /></Button>
            </div>}
          </DialogContent>
        )}
      </Dialog>
    </section>
  )
}

function FileRow({
  entry, queue, disabled, active, onPlay, onPreview, onEdit, onRemove, onMoveUp, onMoveDown,
}: {
  entry: FileItem; queue: FileQueue; disabled: boolean; active: boolean
  onPlay: () => void; onPreview: () => void; onEdit: () => void; onRemove: () => void
  onMoveUp?: () => void; onMoveDown?: () => void
}) {
  const item = entry.type === 'file' ? entry.item : undefined
  const info = entry.type === 'link' ? undefined : details(entry)
  const name = entry.type === 'link' ? entry.title : info!.name
  const actions = (
    <div className="ui-attachment-actions">
      <span className="ui-attachment-grip" aria-hidden="true"><GripVertical /></span>
      <Menu>
        <Menu.Trigger render={<Button size="icon-sm" variant="ghost" aria-label={`Действия: ${name}`} />}><MoreHorizontal /></Menu.Trigger>
        <Menu.Content align="end">
          <Menu.Item disabled={disabled || !onMoveUp} onClick={onMoveUp}><ArrowUp /> Выше</Menu.Item>
          <Menu.Item disabled={disabled || !onMoveDown} onClick={onMoveDown}><ArrowDown /> Ниже</Menu.Item>
          {entry.type === 'link' && <Menu.Item disabled={disabled} onClick={onEdit}>Изменить ссылку</Menu.Item>}
          {item && queue.canPause(item) && <Menu.Item disabled={disabled} onClick={() => queue.stop(item.id, true)}>Пауза</Menu.Item>}
          {item && ['sending', 'queued', 'paused'].includes(item.state) &&
            <Menu.Item disabled={disabled} onClick={() => queue.stop(item.id)}>Отменить загрузку</Menu.Item>}
          {item && ['paused', 'cancelled', 'error'].includes(item.state) &&
            <Menu.Item disabled={disabled} onClick={() => queue.retry(item.id)}>{item.state === 'paused' ? 'Продолжить' : 'Повторить'}</Menu.Item>}
          {item?.state === 'error' && item.checkpoint &&
            <Menu.Item disabled={disabled} onClick={() => queue.retry(item.id, true)}>Загрузить заново</Menu.Item>}
        </Menu.Content>
      </Menu>
      <Button size="icon-sm" variant="ghost" disabled={disabled} aria-label={`Удалить: ${name}`} onClick={onRemove}><X /></Button>
    </div>
  )
  const status = item && item.state !== 'local' && (
    <div className="ui-attachment-status">
      <span role="status">{item.state === 'done' && <Check aria-hidden="true" />} {uploadStateLabels[item.state]}</span>
      {item.state === 'sending' && <progress aria-label={name} value={item.total ? item.sent : undefined} max={item.total} />}
      {['paused','cancelled','error'].includes(item.state) &&
        <Button size="xs" variant="neutral" disabled={disabled} onClick={() => queue.retry(item.id)}>
          {item.state === 'paused' ? 'Продолжить' : 'Повторить'}
        </Button>}
      {item.error && <span role="status">{item.error}</span>}
    </div>
  )
  if (entry.type === 'link') {
    const href = webUrl(entry.url)
    return <>
      <div className="ui-file-inner"><LinkIcon className="ui-attachment-icon" aria-hidden="true" />
      <div className="ui-attachment-name" title={name}>{href ? <a href={href} target="_blank" rel="noopener noreferrer">{name} <ExternalLink size={14} aria-hidden="true" /></a> : name}
        <small title={entry.url}>{href ? new URL(href).hostname : entry.url}</small>
      </div></div>
      {actions}
    </>
  }
  return (
    <EntrySource entry={entry}>{(src) => info!.mime.startsWith('image/') ? <>
      <button type="button" className="ui-attachment-image" onClick={onPreview} aria-label={`Открыть: ${name}, ${formatBytes(info!.bytes)}`}>
        {src ? <img src={src} alt="" draggable={false} /> : <ImageIcon aria-hidden="true" />}
        <small>{formatBytes(info!.bytes)}</small>
      </button>
      {status}
      {actions}
    </> : <>
      <div className="ui-file-inner">
      {info!.mime.startsWith('audio/') ? <Mic className="ui-attachment-icon" aria-hidden="true" /> :
        info!.mime.startsWith('video/') ? <Video className="ui-attachment-icon" aria-hidden="true" /> :
          <FileText className="ui-attachment-icon" aria-hidden="true" />}
      <div className="ui-attachment-name" title={name}>
        {info!.mime.startsWith('audio/') ? <strong className="sr-only">{name}</strong> :
          <button type="button" onClick={onPreview} className="ui-attachment-title" title={name}>{name}</button>}
        {info!.mime.startsWith('audio/')
          ? <InlineAudio key={keyOf(entry)} src={src} file={item?.file} bytes={info!.bytes} name={name} active={active} onPlay={onPlay} />
          : <small>{formatBytes(info!.bytes)}</small>}
        {status}
      </div>
      {src && !/^(audio|video)\//.test(info!.mime) && (
        <ButtonLink render={<a href={src} download={name} aria-label={`Скачать: ${name}`} />}
          variant="ghost" size="icon-sm"><Download /></ButtonLink>
      )}
      </div>
      {actions}
    </>}</EntrySource>
  )
}
