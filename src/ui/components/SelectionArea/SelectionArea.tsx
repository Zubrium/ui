import { useRef, type ReactNode, type PointerEvent, type KeyboardEvent } from 'react'

export type NormalPoint = { x: number; y: number }
export type NormalRect = NormalPoint & { width: number; height: number }
export type SelectionAreaProps = {
  children: ReactNode; value?: NormalRect; onChange: (rect: NormalRect) => void
  point?: NormalPoint; disabled?: boolean; label: string
}
const clamp = (n: number) => Math.min(1, Math.max(0, n))
function rectangle(a: NormalPoint, b: NormalPoint): NormalRect {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) }
}
export function SelectionArea({ children, value, onChange, point, disabled, label }: SelectionAreaProps) {
  const surface = useRef<HTMLDivElement>(null)
  const drag = useRef<{ start: NormalPoint; rect?: NormalRect; mode: 'draw' | 'move' | 'resize' } | null>(null)
  function position(e: PointerEvent): NormalPoint {
    const box = surface.current!.getBoundingClientRect()
    return { x: clamp((e.clientX - box.left) / (box.width || 1)), y: clamp((e.clientY - box.top) / (box.height || 1)) }
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (disabled || e.button !== 0) return
    const target = e.target as HTMLElement
    const mode = target.dataset.handle === 'resize' ? 'resize' : target.dataset.handle === 'move' ? 'move' : 'draw'
    drag.current = { start: position(e), rect: value, mode }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (mode === 'draw') onChange(rectangle(position(e), position(e)))
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    const p = position(e)
    if (d.mode === 'draw' || !d.rect) onChange(rectangle(d.start, p))
    else if (d.mode === 'move') onChange({ ...d.rect,
      x: Math.min(1 - d.rect.width, Math.max(0, d.rect.x + p.x - d.start.x)),
      y: Math.min(1 - d.rect.height, Math.max(0, d.rect.y + p.y - d.start.y)) })
    else onChange({ ...d.rect, width: Math.max(0, p.x - d.rect.x), height: Math.max(0, p.y - d.rect.y) })
  }
  function keyboard(e: KeyboardEvent<HTMLButtonElement>, resize: boolean) {
    if (!value || disabled) return
    const delta = e.shiftKey ? 0.05 : 0.01
    const dx = e.key === 'ArrowRight' ? delta : e.key === 'ArrowLeft' ? -delta : 0
    const dy = e.key === 'ArrowDown' ? delta : e.key === 'ArrowUp' ? -delta : 0
    if (!dx && !dy) return
    e.preventDefault()
    onChange(resize ? { ...value, width: Math.min(1 - value.x, clamp(value.width + dx)), height: Math.min(1 - value.y, clamp(value.height + dy)) }
      : { ...value, x: Math.min(1 - value.width, clamp(value.x + dx)), y: Math.min(1 - value.height, clamp(value.y + dy)) })
  }
  const center = value && { x: value.x + value.width / 2, y: value.y + value.height / 2 }
  return <div className="ui-selection">
    <div ref={surface} className="ui-selection-surface" aria-label={label} onPointerDown={down} onPointerMove={move}
      onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}>
      <div className="ui-selection-content">{children}</div>
      {value && <div className="ui-selection-rect" style={{ left: value.x * 100 + '%', top: value.y * 100 + '%', width: value.width * 100 + '%', height: value.height * 100 + '%' }}>
        <button type="button" data-handle="move" aria-label="Переместить область" disabled={disabled} onKeyDown={e => keyboard(e, false)} />
        <button type="button" data-handle="resize" aria-label="Изменить размер области" disabled={disabled} onKeyDown={e => keyboard(e, true)} />
      </div>}
      {point && <svg className="ui-selection-point" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {center && <line x1={center.x * 100} y1={center.y * 100} x2={point.x * 100} y2={point.y * 100} />}
        <circle cx={point.x * 100} cy={point.y * 100} r="1" />
      </svg>}
    </div>
    {center && point && <small>Расстояние {Math.hypot(center.x - point.x, center.y - point.y).toFixed(3)} в нормализованных координатах</small>}
  </div>
}
