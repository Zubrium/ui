import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { defaultRangeExtractor, useVirtualizer } from '@tanstack/react-virtual'

export type ScrollAnchor = { key: string; offset: number }
export type VirtualCollectionProps<T> = {
  items: readonly T[]
  getKey: (item: T) => string
  renderItem: (item: T) => ReactNode
  height?: number
  estimate?: number
  overscan?: number
  queryKey?: string
  restore?: ScrollAnchor
  onPosition?: (anchor: ScrollAnchor) => void
}

export function VirtualCollection<T>(props: VirtualCollectionProps<T>) {
  return <VirtualWindow key={props.queryKey} {...props} />
}

function VirtualWindow<T>({
  items,
  renderItem,
  getKey,
  height = 400,
  estimate = 48,
  overscan = 5,
  restore,
  onPosition,
}: VirtualCollectionProps<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const [focus, set] = useState<string>()
  const i = items.findIndex((item) => getKey(item) === focus)
  // TanStack Virtual exposes live measurement methods that must not be memoized.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtual = useVirtualizer({
    count: items.length,
    getScrollElement: () => ref.current,
    estimateSize: () => estimate,
    getItemKey: (i) => getKey(items[i]),
    overscan,
    rangeExtractor: (range) =>
      Array.from(new Set([...defaultRangeExtractor(range), ...(i >= 0 ? [i] : [])])).sort((a, b) => a - b),
  })
  const initial = useRef(restore)

  useLayoutEffect(() => {
    if (!initial.current || !items.length) return
    const index = items.findIndex((item) => getKey(item) === initial.current?.key)
    if (index < 0) return
    virtual.scrollToOffset((virtual.getOffsetForIndex(index, 'start')?.[0] ?? 0) + initial.current.offset)
    initial.current = undefined
  }, [virtual, items, getKey])

  return (
    <div
      ref={ref}
      style={{ height, overflow: 'auto' }}
      tabIndex={0}
      className="ui-focus ui-collection"
      role="list"
      onScroll={(event) => {
        const row = virtual.getVirtualItemForOffset(event.currentTarget.scrollTop)
        if (row) onPosition?.({ key: String(row.key), offset: event.currentTarget.scrollTop - row.start })
      }}
    >
      <div style={{ height: virtual.getTotalSize(), position: 'relative' }}>
        {virtual.getVirtualItems().map((row) => (
          <div
            key={String(row.key)}
            data-index={row.index}
            role="listitem"
            aria-posinset={row.index + 1}
            aria-setsize={items.length}
            onFocus={() => set(String(row.key))}
            onBlur={() => set(undefined)}
            ref={virtual.measureElement}
            style={{ position: 'absolute', top: 0, width: '100%', transform: `translateY(${row.start}px)` }}
          >
            {renderItem(items[row.index])}
          </div>
        ))}
      </div>
    </div>
  )
}
