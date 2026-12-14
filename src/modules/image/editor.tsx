import { Range } from '../shared/range'
import { Checkbox } from '../../ui/primitives/forms/checkbox'
import { Undo2, Redo2, FlipHorizontal2, FlipVertical2, RotateCw, Crop, ImageIcon, Images } from 'lucide-react'
import { useEffect, useState, useRef } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import { Button } from '../../ui/primitives/actions/button'
import { Input } from '../../ui/primitives/forms/input'
import { download } from '../shared/download'
import { useHistory } from '../shared/state'
export type ImageRecipe = {
  version: 1
  crop?: Area
  rotation: number
  flipX: boolean
  flipY: boolean
  brightness: number
  contrast: number
  saturation: number
  width: number
  height: number
  alt: string
  decorative: boolean
  align: 'left' | 'center' | 'right'
}
export type OutputFormat = 'image/png' | 'image/jpeg' | 'image/webp' | 'image/avif'
export function imageRecipe(width: number, height: number, alt = ''): ImageRecipe {
  return {
    version: 1,
    width,
    height,
    alt,
    rotation: 0,
    flipX: false,
    flipY: false,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    align: 'center',
    decorative: false,
  }
}
function filter(r: ImageRecipe) {
  return 'brightness(' + r.brightness + '%) contrast(' + r.contrast + '%) saturate(' + r.saturation + '%)'
}
export async function renderImage(
  src: string,
  r: ImageRecipe,
  format: OutputFormat = 'image/png',
  quality = 0.9,
  background?: string,
) {
  if (format === 'image/jpeg' && !background) throw Error('Для JPEG выберите подложку')
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = src
  await img.decode()
  if (r.width * r.height > 32_000_000 || r.width < 1 || r.height < 1) throw Error('Уменьшите разрешение')
  const c = document.createElement('canvas')
  c.width = r.width
  c.height = r.height
  const ctx = c.getContext('2d')
  if (!ctx) throw Error('Недоступен Canvas')
  if (background) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, c.width, c.height)
  }
  const angle = (r.rotation * Math.PI) / 180
  const w = img.naturalWidth,
    h = img.naturalHeight
  const rw = Math.abs(w * Math.cos(angle)) + Math.abs(h * Math.sin(angle)),
    rh = Math.abs(h * Math.cos(angle)) + Math.abs(w * Math.sin(angle))
  const crop = r.crop ?? { width: rw, height: rh, x: 0, y: 0 }
  ctx.scale(c.width / crop.width, c.height / crop.height)
  ctx.translate(rw / 2 - crop.x, rh / 2 - crop.y)
  ctx.rotate(angle)
  ctx.scale(r.flipX ? -1 : 1, r.flipY ? -1 : 1)
  ctx.filter = filter(r)
  ctx.drawImage(img, -w / 2, -h / 2)
  return new Promise<Blob>((resolve, reject) =>
    c.toBlob(
      (blob) =>
        blob?.type === format
          ? resolve(blob)
          : reject(Error('Кодировщик недоступен. Выберите другой формат.')),
      format,
      quality,
    ),
  )
}
type Props = {
  src: string
  initial: ImageRecipe
  onSave?: (recipe: ImageRecipe, file: Blob) => void | Promise<void>
}
export function ImageEditor(props: Props) {
  return <Session key={props.src} {...props} />
}
function Session({ src, initial, onSave }: Props) {
  const history = useHistory(initial)
  const [draft, adjust] = useState<Partial<ImageRecipe>>({})
  const r = Object.keys(draft).length ? { ...history.now, ...draft } : history.now
  const [crop, position] = useState({ x: 0, y: 0 }),
    [zoom, scale] = useState(1),
    [aspect, ratio] = useState(initial.width / initial.height)
  const area = useRef<Area | null>(null)
  const [compare, original] = useState(false),
    [format, type] = useState<OutputFormat>('image/png'),
    [quality, setQuality] = useState(0.9)
  const [error, fail] = useState(''),
    [busy, lock] = useState(false)
  const [editing, edit] = useState(false)
  const [bg, back] = useState('')
  function change(patch: Partial<ImageRecipe>) {
    adjust({})
    const next = { ...r, ...patch }
    if ((Object.keys(next) as (keyof ImageRecipe)[]).some((key) => next[key] !== history.now[key])) {
      history.commit(next)
    }
  }
  async function save() {
    if (!r.alt.trim() && !r.decorative) {
      fail('Добавьте описание')
      return
    }
    lock(true)
    fail('')
    try {
      const blob = await renderImage(src, r, format, quality, format === 'image/jpeg' ? bg : undefined)
      if (onSave) await onSave(r, blob)
      else download(blob, 'image.' + format.split('/')[1])
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Ошибка экспорта')
    } finally {
      lock(false)
    }
  }
  return (
    <fieldset disabled={busy} className="ui-module ui-workbench ui-image w-full">
      <header className="ui-tools">
        <ImageIcon size={20} />
        <strong>Изображение</strong>
        <small>
          {r.width} × {r.height} px
        </small>
      </header>
      <div className="ui-image-body">
        <div className="min-w-0 grid gap-2 content-start">
          <div className="ui-stage relative overflow-hidden">
            {compare ? (
              <img className="object-contain size-full" src={src} alt={initial.alt} />
            ) : editing ? (
              <Cropper
                image={src}
                crop={crop}
                aspect={aspect}
                zoom={zoom}
                rotation={r.rotation}
                onCropChange={position}
                onZoomChange={scale}
                onCropComplete={(_, pixels) => {
                  area.current = pixels
                }}
                style={{ mediaStyle: { filter: filter(r) } }}
                transform={
                  'translate(' +
                  crop.x +
                  'px,' +
                  crop.y +
                  'px) rotate(' +
                  r.rotation +
                  'deg) scale(' +
                  (r.flipX ? -zoom : zoom) +
                  ',' +
                  (r.flipY ? -zoom : zoom) +
                  ')'
                }
              />
            ) : (
              <Preview src={src} recipe={r} />
            )}
          </div>
          <div className="ui-tools ui-crop justify-center">
            <Button
              variant="ghost"
              aria-pressed={compare}
              title="Оригинал"
              aria-label="Оригинал"
              size="icon-sm"
              onClick={() => original(!compare)}
              disabled={editing}
            >
              <Images aria-hidden="true" />
            </Button>
            <Button
              variant="neutral"
              aria-label={editing ? 'Применить кадр' : 'Кадрировать'}
              title={editing ? 'Применить кадр' : 'Кадрировать'}
              onClick={() => {
                if (editing && area.current) {
                  const c = area.current
                  change({ crop: c, width: c.width, height: c.height })
                }
                original(false)
                edit(!editing)
              }}
            >
              <Crop />
              {editing ? 'Применить кадр' : <span className="ui-crop-label">Кадрировать</span>}
            </Button>
            {editing && (
              <>
                <Range
                  aria-label="Масштаб кадра"
                  min={1}
                  max={3}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => scale(+e.target.value)}
                />
                <input
                  aria-label="Пропорции"
                  type="number"
                  min={0.1}
                  max={10}
                  step={0.01}
                  value={aspect}
                  onChange={(e) => ratio(Math.max(0.1, +e.target.value))}
                />
                <Button variant="ghost" onClick={() => edit(false)}>
                  Отмена
                </Button>
              </>
            )}
            <div className="flex gap-1">
              <Button
                variant="ghost"
                onClick={() =>
                  change({
                    rotation: (r.rotation + 90) % 360,
                    width: r.height,
                    height: r.width,
                    crop: undefined,
                  })
                }
                size="icon-sm"
                title="Повернуть"
                aria-label="Повернуть"
              >
                <RotateCw aria-hidden="true" />
                <span className="sr-only">Повернуть</span>
              </Button>
              <Button
                variant="ghost"
                aria-pressed={r.flipX}
                onClick={() => change({ flipX: !r.flipX })}
                size="icon-sm"
                title="По горизонтали"
                aria-label="По горизонтали"
              >
                <FlipHorizontal2 aria-hidden="true" />
                <span className="sr-only">По горизонтали</span>
              </Button>
              <Button
                variant="ghost"
                aria-pressed={r.flipY}
                onClick={() => change({ flipY: !r.flipY })}
                size="icon-sm"
                title="По вертикали"
                aria-label="По вертикали"
              >
                <FlipVertical2 aria-hidden="true" />
                <span className="sr-only">По вертикали</span>
              </Button>
            </div>
          </div>
        </div>
        <div className="ui-adjust">
          {(['brightness', 'contrast', 'saturation'] as const).map((k, i) => (
            <label className="ui-meter" key={k}>
              <span>{['Яркость', 'Контраст', 'Насыщенность'][i]}</span>
              <span>{r[k]}%</span>
              <Range
                onChange={(e) => adjust({ [k]: +e.target.value })}
                onBlur={() => {
                  if (draft[k] != null) change(draft)
                }}
                min={0}
                max={200}
                value={r[k]}
                onPointerUp={(e) => change({ [k]: +e.currentTarget.value })}
                onKeyUp={(e) => change({ [k]: +e.currentTarget.value })}
              />
            </label>
          ))}
          <label>
            Ширина, px
            <Input
              className="max-w-32"
              type="number"
              min={1}
              value={r.width}
              onChange={(e) => {
                const width = Math.max(1, +e.target.value)
                change({ width, height: Math.max(1, Math.round((width * r.height) / r.width)) })
              }}
            />
          </label>
          <label>
            Позиция
            <select
              aria-label="Выравнивание"
              value={r.align}
              onChange={(e) => change({ align: e.target.value as ImageRecipe['align'] })}
            >
              <option value="left">Слева</option>
              <option value="center">По центру</option>
              <option value="right">Справа</option>
            </select>
          </label>
          <label>
            Формат
            <select value={format} aria-label="Формат" onChange={(e) => type(e.target.value as OutputFormat)}>
              {['png', 'jpeg', 'webp', 'avif'].map((t) => (
                <option key={t} value={'image/' + t}>
                  {t.toUpperCase()}
                </option>
              ))}
            </select>
          </label>{' '}
          {format !== 'image/png' && (
            <label>
              Качество {Math.round(quality * 100)}%
              <Range
                min={0.1}
                max={1}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(+e.target.value)}
              />
            </label>
          )}
          {format === 'image/jpeg' && (
            <label>
              Подложка
              <input type="color" onChange={(e) => back(e.target.value)} />
            </label>
          )}
        </div>
      </div>
      <label className="ui-description">
        Описание
        <Input disabled={r.decorative} value={r.alt} onChange={(e) => change({ alt: e.target.value })} />
      </label>
      <label>
        <Checkbox
          checked={r.decorative}
          onCheckedChange={(checked) => change({ decorative: checked, alt: '' })}
        />{' '}
        Декоративное
      </label>
      <div className="ui-tools">
        <Button
          variant="ghost"
          disabled={!history.canUndo}
          onClick={history.undo}
          size="icon-sm"
          title="Отменить"
          aria-label="Отменить"
        >
          <Undo2 aria-hidden="true" />
          <span className="sr-only">Отменить</span>
        </Button>
        <Button
          variant="ghost"
          disabled={!history.canRedo}
          onClick={history.redo}
          size="icon-sm"
          title="Повторить"
          aria-label="Повторить"
        >
          <Redo2 aria-hidden="true" />
          <span className="sr-only">Повторить</span>
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            history.commit(initial)
            original(false)
            fail('')
            adjust({})
            scale(1)
            position({ x: 0, y: 0 })
            edit(false)
          }}
        >
          Сбросить
        </Button>
        <Button className="ms-auto" disabled={editing} onClick={save}>
          {onSave ? 'Сохранить' : 'Скачать'}
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}
    </fieldset>
  )
}
function Preview({ src, recipe }: { src: string; recipe: ImageRecipe }) {
  const [url, set] = useState('')
  useEffect(() => {
    let live = true,
      created = ''
    const factor = Math.min(1, 1000 / Math.max(recipe.width, recipe.height))
    void renderImage(src, {
      ...recipe,
      width: Math.max(1, Math.round(recipe.width * factor)),
      height: Math.max(1, Math.round(recipe.height * factor)),
    })
      .then((blob) => {
        if (live) {
          created = URL.createObjectURL(blob)
          set(created)
        }
      })
      .catch(() => {
        if (live) set('')
      })
    return () => {
      live = false
      if (created) URL.revokeObjectURL(created)
    }
  }, [src, recipe])
  return (
    <img
      alt={recipe.alt}
      src={url || src}
      style={{ objectPosition: recipe.align }}
      className="object-contain size-full"
    />
  )
}
