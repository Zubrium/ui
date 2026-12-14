import { Range } from '../shared/range'
import {
  Undo2,
  Redo2,
  Brush,
  Square,
  Type,
  ArrowUpRight,
  ImageIcon,
  Waypoints,
  Eraser,
  MousePointer2,
  Hand,
  Trash2,
  Scan,
  Download,
} from 'lucide-react'
import { createElement, useId, useRef, useState, type PointerEvent } from 'react'
import { Button } from '../../ui/primitives/actions/button'
import { Input } from '../../ui/primitives/forms/input'
import { useHistory } from '../shared/state'
import { download } from '../shared/download'
export type CanvasMode = 'drawing' | 'whiteboard' | 'annotation' | 'diagram' | 'composition' | 'signature'
type Point = [number, number]
type Shape = 'brush' | 'box' | 'text' | 'arrow' | 'image' | 'connector' | 'eraser'
type Tool = Shape | 'move' | 'pan'
export type SceneNode = {
  id: string
  kind: Shape
  x: number
  y: number
  points: Point[]
  color: string
  width: number
  text?: string
  src?: string
  ends?: [string, string]
  hidden?: boolean
  angle: number
  scale: number
  group?: string
}
export type Scene = { version: 1; nodes: SceneNode[] }
const toolIcons = {
  brush: Brush,
  box: Square,
  text: Type,
  arrow: ArrowUpRight,
  image: ImageIcon,
  connector: Waypoints,
  eraser: Eraser,
  move: MousePointer2,
  pan: Hand,
}
const names: Record<Tool, string> = {
  brush: 'Кисть',
  box: 'Рамка',
  move: 'Выбор',
  pan: 'Рука',
  text: 'Текст',
  arrow: 'Стрелка',
  image: 'Фото',
  connector: 'Связь',
  eraser: 'Ластик',
}
const tools: Record<CanvasMode, Tool[]> = {
  drawing: ['brush', 'eraser', 'move', 'pan'],
  whiteboard: ['move', 'pan', 'box', 'text', 'brush', 'image', 'eraser'],
  signature: ['brush', 'eraser'],
  diagram: ['move', 'box', 'text', 'connector', 'pan'],
  annotation: ['brush', 'arrow', 'text', 'move', 'pan', 'eraser'],
  composition: ['move', 'box', 'image', 'text', 'brush', 'pan'],
}
function transform(n: SceneNode) {
  return 'translate(' + n.x + ' ' + n.y + ') rotate(' + n.angle + ') scale(' + n.scale + ')'
}
function path(n: SceneNode) {
  return 'M' + n.points.map((p) => p.join(' ')).join(' L') + (n.points.length === 1 ? ' l.01 .01' : '')
}
function center(n: SceneNode): Point {
  const [x, y] = n.points.at(-1) ?? [0, 0],
    a = (n.angle * Math.PI) / 180
  return [
    n.x + (n.scale * (x * Math.cos(a) - y * Math.sin(a))) / 2,
    n.y + (n.scale * (x * Math.sin(a) + y * Math.cos(a))) / 2,
  ]
}
export function removeNodes(nodes: SceneNode[], ids: string[]) {
  return nodes.filter((n) => !ids.includes(n.id) && !n.ends?.some((id) => ids.includes(id)))
}
type Props = {
  mode: CanvasMode
  label: string
  initial?: Scene
  background?: string
  artboard?: { width: number; height: number }
  image?: string
  onChange?: (s: Scene) => void
  onExport?: (blob: Blob, scene: Scene) => void
}
export function Canvas(props: Props) {
  return <Board key={props.mode} {...props} />
}
function Board({ mode, label, initial, background, image, onChange, onExport, artboard }: Props) {
  const { width: boardWidth, height: boardHeight } = artboard ?? { width: 800, height: 450 }
  if (
    !Number.isSafeInteger(boardWidth) ||
    boardWidth < 1 ||
    !Number.isSafeInteger(boardHeight) ||
    boardHeight < 1
  )
    throw Error('Invalid canvas dimensions')
  const history = useHistory(initial?.nodes ?? [])
  const [nodes, preview] = useState(history.now)
  const [selected, select] = useState<string[]>([])
  const [tool, pick] = useState<Tool>(tools[mode][0])
  const [text, title] = useState('Текст'),
    [color, ink] = useState(''),
    [width, size] = useState(4)
  const [zoom, scale] = useState(1),
    [origin, pan] = useState<Point>([0, 0]),
    [error, fail] = useState('')
  const svg = useRef<SVGSVGElement>(null)
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const gesture = useRef<{
    start: Point
    base: SceneNode[]
    ids: string[]
    node?: SceneNode
    origin: Point
    pointer: number
  } | null>(null)
  function publish(next: SceneNode[]) {
    preview(next)
    onChange?.({ version: 1, nodes: next })
  }
  function commit(next: SceneNode[]) {
    history.commit(next)
    publish(next)
  }
  function change(fn: (n: SceneNode) => SceneNode) {
    commit(nodes.map((n) => (selected.includes(n.id) ? fn(n) : n)))
  }
  function step(back: boolean) {
    const next = back ? history.previous : history.next
    if (!next) return
    if (back) history.undo()
    else history.redo()
    select([])
    publish(next)
  }
  function point(e: PointerEvent<SVGSVGElement>): Point {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse())
    return [p.x, p.y]
  }
  function down(e: PointerEvent<SVGSVGElement>) {
    if (gesture.current || !e.isPrimary || e.button !== 0) return
    const start = point(e),
      [x, y] = start
    const hit = (e.target as Element).closest('[data-node]')?.getAttribute('data-node')
    const target = nodes.find((n) => n.id === hit)
    let ids: string[] = [],
      node: SceneNode | undefined
    if (tool === 'move') {
      const group = target?.group
        ? nodes.filter((n) => n.group === target.group).map((n) => n.id)
        : hit
          ? [hit]
          : []
      ids = e.shiftKey
        ? [...new Set([...selected, ...group])]
        : hit && selected.includes(hit)
          ? selected
          : group
      select(ids)
    } else if (tool === 'connector') {
      if (!hit || target?.ends) return
      if (selected.length !== 1 || selected[0] === hit) {
        select([hit])
        return
      }
      node = {
        id: crypto.randomUUID(),
        kind: tool,
        x: 0,
        y: 0,
        ends: [selected[0], hit],
        points: [],
        width,
        color: color || 'currentColor',
        angle: 0,
        scale: 1,
      }
    } else if (tool !== 'pan') {
      node = {
        id: crypto.randomUUID(),
        kind: tool,
        x,
        y,
        points: [[0, 0]],
        width,
        color: color || 'currentColor',
        angle: 0,
        scale: 1,
        text,
        src: tool === 'image' ? image : undefined,
      }
      if (tool === 'box' || tool === 'image') node.points.push([140, 90])
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current = { start, base: nodes, ids, node, origin, pointer: e.pointerId }
    if (node) {
      preview([...nodes, node])
      select([])
    }
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const g = gesture.current
    if (!g || g.pointer !== e.pointerId) return
    const [x, y] = point(e),
      dx = x - g.start[0],
      dy = y - g.start[1]
    if (tool === 'pan') {
      pan([origin[0] - dx, origin[1] - dy])
      return
    }
    if (g.node) {
      const n = g.node
      if (n.kind === 'brush' || n.kind === 'eraser') n.points.push([dx, dy])
      else if (['box', 'image', 'arrow'].includes(n.kind)) n.points[1] = [dx, dy]
      preview([...g.base, { ...n }])
    } else if (g.ids.length)
      preview(g.base.map((n) => (g.ids.includes(n.id) ? { ...n, x: n.x + dx, y: n.y + dy } : n)))
  }
  async function exportPng(layer = false) {
    if (!svg.current) return
    try {
      const clone = svg.current.cloneNode(true) as SVGSVGElement
      clone.querySelectorAll('[data-highlight]').forEach((n) => n.remove())
      if (layer) clone.querySelector('[data-background]')?.remove()
      let bounds = [0, 0, boardWidth, boardHeight]
      if (mode === 'whiteboard' || mode === 'composition') {
        const group = svg.current.querySelector<SVGGElement>('[data-content]')!
        const box = group.getBBox()
        bounds = [box.x - 12, box.y - 12, box.width + 24, box.height + 24]
      }
      const [, , w, h] = bounds
      if (w * h > 32000000 || w > 16000 || h > 16000) throw Error()
      clone.setAttribute('viewBox', bounds.join(' '))
      clone.setAttribute('width', String(w))
      clone.setAttribute('height', String(h))
      clone.style.color = getComputedStyle(svg.current).color
      for (const el of Array.from(clone.querySelectorAll('image'))) {
        const response = await fetch(el.getAttribute('href')!)
        if (!response.ok) throw Error()
        const blob = await response.blob()
        const data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = reject
          reader.readAsDataURL(blob)
        })
        el.setAttribute('href', data)
      }
      clone.removeAttribute('class')
      clone.style.background = 'transparent'
      const img = new Image()
      img.src =
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone))
      await img.decode()
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const ctx = c.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      if (mode === 'signature' && !ctx.getImageData(0, 0, w, h).data.some((v, i) => i % 4 === 3 && v)) {
        fail('Добавьте подпись')
        return
      }
      const blob = await new Promise<Blob>((resolve, reject) =>
        c.toBlob((b) => (b ? resolve(b) : reject(Error()))),
      )
      if (onExport) onExport(blob, { version: 1, nodes })
      else download(blob, mode + '.png')
      fail('')
    } catch {
      fail('Проверьте доступ к изображению или уменьшите размер сцены')
    }
  }
  function render(n: SceneNode) {
    const [x, y] = n.points.at(-1) ?? [0, 0]
    const shape = { x: Math.min(0, x), y: Math.min(0, y), width: Math.abs(x), height: Math.abs(y) }
    if (n.ends) {
      const [a, b] = n.ends.map((key) => nodes.find((v) => v.id === key))
      if (!a || !b || a.hidden || b.hidden) return null
      return <path d={'M' + center(a).join(' ') + ' L' + center(b).join(' ')} />
    }
    if (n.kind === 'text')
      return (
        <text fill={n.color} fontSize={24} stroke="none">
          {n.text}
        </text>
      )
    if (n.kind === 'box') return <rect {...shape} fill="transparent" rx={8} />
    if (n.kind === 'image') return <image {...shape} href={n.src} />
    if (n.kind === 'arrow') {
      const a = (Math.atan2(y, x) * 180) / Math.PI
      return (
        <>
          <path d={path(n)} />
          <path d="M-14 -7 L0 0 L-14 7" transform={'translate(' + x + ' ' + y + ') rotate(' + a + ')'} />
        </>
      )
    }
    return <path d={path(n)} />
  }
  return (
    <div className="ui-module ui-workbench ui-board w-full">
      <div role="group" aria-label="Инструменты" className="ui-tools">
        {tools[mode].map((t) => (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={names[t]}
            title={names[t]}
            key={t}
            aria-pressed={tool === t}
            disabled={t === 'image' && !image}
            onClick={() => {
              pick(t)
              select([])
            }}
          >
            {createElement(toolIcons[t])}
          </Button>
        ))}
        <input aria-label="Цвет" title="Цвет" type="color" onChange={(e) => ink(e.target.value)} />
        <Range
          aria-label="Толщина"

          min={1}
          max={40}
          value={width}
          onChange={(e) => size(+e.target.value)}
        />
        <small>{width} px</small>
        {tool === 'text' && <Input aria-label="Текст" value={text} onChange={(e) => title(e.target.value)} />}
      </div>
      <svg
        ref={svg}
        aria-label={label}
        role="group"
        tabIndex={0}
        className="w-full aspect-video ui-paper touch-none ui-focus"
        style={{ aspectRatio: boardWidth + '/' + boardHeight }}
        viewBox={[...origin, boardWidth / zoom, boardHeight / zoom].join(' ')}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={(e) => {
          const g = gesture.current
          if (!g || e.pointerId !== g.pointer) return
          gesture.current = null
          if (g.node) commit([...g.base, g.node])
          else if (nodes !== g.base) commit(nodes)
        }}
        onPointerCancel={() => {
          const g = gesture.current
          if (g) {
            preview(g.base)
            pan(g.origin)
          }
          gesture.current = null
        }}
        onKeyDown={(e) => {
          if (e.key === 'Delete') commit(removeNodes(nodes, selected))
          if (e.key.startsWith('Arrow')) {
            e.preventDefault()
            change((n) => ({
              ...n,
              x: n.x + (e.key === 'ArrowLeft' ? -5 : e.key === 'ArrowRight' ? 5 : 0),
              y: n.y + (e.key === 'ArrowUp' ? -5 : e.key === 'ArrowDown' ? 5 : 0),
            }))
          }
        }}
      >
        {background && <image data-background="" href={background} width={boardWidth} height={boardHeight} />}
        <defs>
          {nodes.map(
            (n, i) =>
              n.kind === 'eraser' &&
              !n.hidden && (
                <mask
                  key={n.id}
                  id={id + n.id}
                  maskUnits="userSpaceOnUse"
                  x="-100000"
                  y="-100000"
                  width="200000"
                  height="200000"
                >
                  <rect x="-100000" y="-100000" width="200000" height="200000" fill="white" />
                  {nodes
                    .slice(i)
                    .filter((k) => k.kind === 'eraser' && !k.hidden)
                    .map((k) => (
                      <path
                        key={k.id}
                        d={path(k)}
                        transform={transform(k)}
                        fill="none"
                        stroke="black"
                        strokeWidth={k.width}
                        strokeLinecap="round"
                      />
                    ))}
                </mask>
              ),
          )}
        </defs>
        <g data-content="">
          {nodes.map((n, i) => {
            if (n.hidden || n.kind === 'eraser') return null
            const mask = nodes.slice(i + 1).find((k) => k.kind === 'eraser' && !k.hidden)
            return (
              <g key={n.id} mask={mask ? 'url(#' + id + mask.id + ')' : undefined}>
                <g
                  data-node={n.id}
                  transform={transform(n)}
                  stroke={n.color}
                  fill="none"
                  strokeWidth={n.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {render(n)}
                  {selected.includes(n.id) && <circle data-highlight="" r="8" fill="currentColor" />}
                </g>
              </g>
            )
          })}
        </g>
      </svg>
      <div className="ui-tools">
        <Button
          variant="ghost"
          disabled={!history.canUndo}
          onClick={() => step(true)}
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
          onClick={() => step(false)}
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
            commit([])
            select([])
          }}
          size="icon-sm"
          title="Очистить"
          aria-label="Очистить"
        >
          <Trash2 aria-hidden="true" />
          <span className="sr-only">Очистить</span>
        </Button>
        {mode !== 'signature' && (
          <>
            <Range
              aria-label="Масштаб"

              min=".25"
              max="4"
              step=".25"
              value={zoom}
              onChange={(e) => scale(+e.target.value)}
            />
            <small>{zoom * 100}%</small>
            <Button
              variant="ghost"
              onClick={() => {
                pan([0, 0])
                scale(1)
              }}
              size="icon-sm"
              title="К началу"
              aria-label="К началу"
            >
              <Scan aria-hidden="true" />
              <span className="sr-only">К началу</span>
            </Button>
          </>
        )}
        <Button className="ms-auto" onClick={() => exportPng()}>
          <Download />
          PNG
        </Button>
        {background && (
          <Button variant="neutral" onClick={() => exportPng(true)}>
            Только слой
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={() =>
            download(
              new Blob([JSON.stringify({ version: 1, nodes })], { type: 'application/json' }),
              'scene.json',
            )
          }
        >
          JSON
        </Button>
      </div>
      {mode !== 'signature' && (
        <details>
          <summary>Слои · {nodes.length}</summary>
          <div className="flex gap-2 flex-wrap">
            {nodes.map((n, i) => (
              <Button
                key={n.id}
                variant="neutral"
                aria-pressed={selected.includes(n.id)}
                onClick={() =>
                  select(selected.includes(n.id) ? selected.filter((v) => v !== n.id) : [...selected, n.id])
                }
              >
                {names[n.kind]} {i + 1}
              </Button>
            ))}
          </div>
          {selected.length > 0 && (
            <div className="flex gap-2 flex-wrap mt-2">
              <Button
                onClick={() => {
                  const group = crypto.randomUUID()
                  change((n) => ({ ...n, group: n.group ? undefined : group }))
                }}
              >
                Группа
              </Button>
              <Button onClick={() => change((n) => ({ ...n, angle: n.angle + 15 }))}>Повернуть</Button>
              <Button onClick={() => change((n) => ({ ...n, scale: n.scale * 1.1 }))}>Увеличить</Button>
              <Button onClick={() => change((n) => ({ ...n, hidden: !n.hidden }))}>Видимость</Button>
              <Button
                onClick={() =>
                  commit([
                    ...nodes.filter((n) => !selected.includes(n.id)),
                    ...nodes.filter((n) => selected.includes(n.id)),
                  ])
                }
              >
                Наверх
              </Button>
              <Button
                onClick={() => {
                  commit(removeNodes(nodes, selected))
                  select([])
                }}
              >
                Удалить
              </Button>
            </div>
          )}
        </details>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
