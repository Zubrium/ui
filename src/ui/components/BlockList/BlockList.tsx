import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../../primitives/actions/button'

export type EditableBlock<T> = { id: string; data: T }
export type BlockListProps<T> = {
  value: readonly EditableBlock<T>[]; onChange: (blocks: EditableBlock<T>[]) => void
  create: () => T; render: (block: EditableBlock<T>, update: (data: T) => void) => ReactNode
  clone?: (data: T) => T; disabled?: boolean
}
export function BlockList<T>({ value, onChange, create, render, clone = structuredClone, disabled }: BlockListProps<T>) {
  const dragging = useRef<string | null>(null)
  const [dragged, setDragged] = useState<string | null>(null)
  const [target, setTarget] = useState<string | null>(null)
  const list = useRef<HTMLOListElement>(null)
  const positions = useRef<Map<string, DOMRect> | null>(null)
  useLayoutEffect(() => {
    const before = positions.current
    positions.current = null
    if (!before || !list.current || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    for (const el of Array.from(list.current.children) as HTMLElement[]) {
      const previous = before.get(el.dataset.blockId!)
      if (!previous || !el.animate) continue
      const next = el.getBoundingClientRect()
      if (previous.y !== next.y) el.animate([{ transform: 'translateY(' + (previous.y - next.y) + 'px)' },
        { transform: 'translateY(0)' }], { duration: 220, easing: 'ease-out' })
    }
  }, [value])
  function move(id: string, target: number) {
    const from = value.findIndex(b => b.id === id)
    if (disabled || from < 0 || target < 0 || target >= value.length) return
    positions.current = new Map(Array.from(list.current?.children ?? []).map(el =>
      [(el as HTMLElement).dataset.blockId!, el.getBoundingClientRect()]))
    const next = [...value]
    next.splice(target, 0, ...next.splice(from, 1))
    onChange(next)
  }
  return <div className="ui-block-list">
    <ol ref={list}>{value.map((block, i) => <li key={block.id} data-block-id={block.id} draggable={!disabled}
      data-dragging={dragged === block.id} data-drop-target={target === block.id && dragged !== block.id}
      onDragStart={e => { dragging.current = block.id; setDragged(block.id); e.dataTransfer.setData('text/plain', block.id); e.dataTransfer.effectAllowed = 'move' }}
      onDragEnd={() => { dragging.current = null; setDragged(null); setTarget(null) }}
      onDragOver={e => { if (dragging.current) { e.preventDefault(); setTarget(block.id) } }}
      onDrop={e => { e.preventDefault(); if (dragging.current) move(dragging.current, i); dragging.current = null; setDragged(null); setTarget(null) }}>
      <div>{render(block, data => { if (!disabled) onChange(value.map(b => b.id === block.id ? { ...b, data } : b)) })}</div>
      <div className="ui-step-actions">
        <Button size="sm" variant="neutral" disabled={disabled || !i} onClick={() => move(block.id, i - 1)}>Выше</Button>
        <Button size="sm" variant="neutral" disabled={disabled || i === value.length - 1} onClick={() => move(block.id, i + 1)}>Ниже</Button>
        <Button size="sm" variant="neutral" disabled={disabled} onClick={() => { const next = [...value]; next.splice(i + 1, 0, { id: crypto.randomUUID(), data: clone(block.data) }); onChange(next) }}>Дублировать</Button>
        <Button size="sm" variant="ghost" disabled={disabled} onClick={() => onChange(value.filter(b => b.id !== block.id))}>Удалить</Button>
      </div>
    </li>)}</ol>
    <Button disabled={disabled} onClick={() => onChange([...value, { id: crypto.randomUUID(), data: create() }])}>Добавить блок</Button>
  </div>
}
