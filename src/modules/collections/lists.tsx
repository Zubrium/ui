import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState, useEffect, useLayoutEffect, useCallback, type ReactNode } from 'react'
import { useVirtualizer, defaultRangeExtractor } from '@tanstack/react-virtual'
import { Button } from '../../ui/primitives/actions/button'
import type { LoadPage } from '../shared/contracts'
export function Pagination({
  page,
  total,
  pageSize = 20,
  hasNext,
  onPageChange,
}: {
  page: number
  total?: number
  pageSize?: number
  hasNext?: boolean
  onPageChange: (n: number) => void
}) {
  const last = total === undefined ? undefined : Math.max(1, Math.ceil(total / pageSize))
  return (
    <nav aria-label="Страницы" className="ui-tools">
      <Button
        variant="ghost"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        size="icon-sm"
        title="Назад"
        aria-label="Назад"
      >
        <ChevronLeft aria-hidden="true" />
        <span className="sr-only">Назад</span>
      </Button>
      {last === undefined ? (
        <span aria-current="page">{page}</span>
      ) : (
        Array.from(
          { length: Math.min(5, last) },
          (_, i) => Math.max(1, Math.min(last - 4, page - 2)) + i,
        ).map((n) => (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-pressed={page === n}
            aria-current={page === n ? 'page' : undefined}
            key={n}
            onClick={() => onPageChange(n)}
          >
            {n}
          </Button>
        ))
      )}
      <Button
        variant="ghost"
        disabled={last === undefined ? !hasNext : page >= last}
        onClick={() => onPageChange(page + 1)}
        size="icon-sm"
        title="Далее"
        aria-label="Далее"
      >
        <ChevronRight aria-hidden="true" />
        <span className="sr-only">Далее</span>
      </Button>
    </nav>
  )
}
type Items<T> = { getKey: (item: T) => string; renderItem: (item: T) => ReactNode }
type InfiniteProps<T> = Items<T> & {
  loadPage: LoadPage<T>
  queryKey: string
  auto?: boolean
  initialCursor?: string
  height?: number
}
export function InfiniteScroll<T>(props: InfiniteProps<T>) {
  return <PageList key={props.queryKey} {...props} />
}
function PageList<T>({
  getKey,
  renderItem,
  queryKey,
  loadPage,
  initialCursor,
  auto = true,
  height = 420,
}: InfiniteProps<T>) {
  const [items, set] = useState<T[]>([])
  const [error, fail] = useState<'next' | 'previous' | null>(null)
  const [busy, loading] = useState(false)
  const [pages, setPages] = useState({ previous: false, done: false })
  const cursors = useRef<{ next?: string | null; previous?: string | null }>({
    next: initialCursor,
    previous: null,
  })
  const active = useRef<AbortController | null>(null)
  const viewport = useRef<HTMLDivElement>(null),
    end = useRef<HTMLDivElement>(null)
  const anchor = useRef<{ row: HTMLElement; top: number } | null>(null)
  const initialized = useRef(false)
  const seen = useRef(new Set<string>())
  const request = useCallback(
    async (direction: 'next' | 'previous') => {
      const cursor = cursors.current[direction]
      if (cursor === null || active.current) return
      const controller = new AbortController()
      active.current = controller
      loading(true)
      fail(null)
      try {
        const result = await loadPage({
          mode: 'cursor',
          queryKey,
          direction,
          cursor,
          signal: controller.signal,
          requestId: crypto.randomUUID(),
        })
        if (controller.signal.aborted) return
        if (result.mode !== 'cursor') throw Error('cursor required')
        const next = direction === 'next' ? result.nextCursor : result.previousCursor
        if (next !== null && (next === cursor || seen.current.has(direction + next)))
          throw Error('cursor loop')
        if (cursor !== undefined) seen.current.add(direction + cursor)
        if (!initialized.current) {
          cursors.current.previous = result.previousCursor
          initialized.current = true
        }
        cursors.current[direction] = next
        setPages({ previous: cursors.current.previous != null, done: cursors.current.next === null })
        if (direction === 'previous' && viewport.current) {
          const top = viewport.current.getBoundingClientRect().top
          const row = Array.from(viewport.current.querySelectorAll<HTMLElement>(':scope > .ui-item')).find(
            (el) => el.getBoundingClientRect().bottom > top,
          )
          if (row) anchor.current = { row, top: row.getBoundingClientRect().top - top }
        }
        set((old) =>
          Array.from(
            new Map(
              (direction === 'previous' ? [...result.items, ...old] : [...old, ...result.items]).map(
                (item) => [getKey(item), item],
              ),
            ).values(),
          ),
        )
      } catch {
        if (!controller.signal.aborted) fail(direction)
      } finally {
        if (controller === active.current) {
          active.current = null
          loading(false)
        }
      }
    },
    [loadPage, getKey, queryKey],
  )
  useLayoutEffect(() => {
    if (anchor.current !== null && viewport.current) {
      const { row, top } = anchor.current
      if (row.isConnected)
        viewport.current.scrollTop +=
          row.getBoundingClientRect().top - viewport.current.getBoundingClientRect().top - top
      anchor.current = null
    }
  }, [items])
  useEffect(
    () => () => {
      active.current?.abort()
      active.current = null
    },
    [],
  )
  useEffect(() => {
    if (!initialized.current && !error) void request('next')
    if (!auto || busy || error || !end.current || !globalThis.IntersectionObserver) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) void request('next')
      },
      { root: viewport.current },
    )
    observer.observe(end.current)
    return () => observer.disconnect()
  }, [auto, busy, error, request, items])
  return (
    <div className="ui-module grid gap-2">
      {pages.previous && (
        <Button disabled={busy} onClick={() => request('previous')}>
          Предыдущие
        </Button>
      )}
      <div
        className="overflow-auto ui-focus ui-collection"
        tabIndex={0}
        ref={viewport}
        style={{ maxHeight: height, overflowAnchor: 'none' }}
        aria-busy={busy}
      >
        {items.map((item) => (
          <div className="ui-item" key={getKey(item)}>
            {renderItem(item)}
          </div>
        ))}
        <div ref={end} className="h-px" />
      </div>
      <span role="status">
        {busy ? 'Загрузка…' : error ? 'Ошибка загрузки' : pages.done ? 'Конец списка' : ''}
      </span>
      <Button
        variant="neutral"
        aria-disabled={busy || (!error && pages.done)}
        onClick={() => request(error ?? 'next')}
      >
        {error ? 'Повторить' : 'Загрузить ещё'}
      </Button>
    </div>
  )
}
export type ScrollAnchor = { key: string; offset: number }
type VirtualProps<T> = Items<T> & {
  items: readonly T[]
  height?: number
  estimate?: number
  overscan?: number
  queryKey?: string
  restore?: ScrollAnchor
  onPosition?: (anchor: ScrollAnchor) => void
}
export function VirtualList<T>(props: VirtualProps<T>) {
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
}: VirtualProps<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const [focus, set] = useState<string>()
  const i = items.findIndex((item) => getKey(item) === focus)
  // TanStack Virtual returns stateful measurement methods that must stay live.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtual = useVirtualizer({
    count: items.length,
    getScrollElement: () => ref.current,
    estimateSize: () => estimate,
    getItemKey: (i) => getKey(items[i]),
    overscan,
    rangeExtractor: (r) =>
      Array.from(new Set([...defaultRangeExtractor(r), ...(i >= 0 ? [i] : [])])).sort((a, b) => a - b),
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
      onScroll={(e) => {
        const el = virtual.getVirtualItemForOffset(e.currentTarget.scrollTop)
        if (el) onPosition?.({ key: String(el.key), offset: e.currentTarget.scrollTop - el.start })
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
            style={{
              position: 'absolute',
              top: 0,
              width: '100%',
              transform: 'translateY(' + row.start + 'px)',
            }}
          >
            {renderItem(items[row.index])}
          </div>
        ))}
      </div>
    </div>
  )
}

type PagedProps<T> = Items<T> & {
  queryKey: string
  page: number
  pageSize?: number
  loadPage: LoadPage<T>
  onPageChange: (page: number) => void
}
export function PagedList<T>({
  queryKey,
  page,
  pageSize = 20,
  loadPage,
  getKey,
  renderItem,
  onPageChange,
}: PagedProps<T>) {
  const [result, display] = useState<{ key: string; items: readonly T[]; hasNext: boolean; total?: number }>()
  const [failed, fail] = useState<string>()
  const [attempt, retry] = useState(0)
  const key = JSON.stringify([queryKey, page, pageSize, attempt])
  const loader = useRef(loadPage)
  useEffect(() => {
    loader.current = loadPage
  }, [loadPage])
  useEffect(() => {
    const controller = new AbortController()
    void Promise.resolve()
      .then(() => {
        controller.signal.throwIfAborted()
        return loader.current({
          mode: 'page',
          page,
          pageSize,
          queryKey,
          requestId: crypto.randomUUID(),
          signal: controller.signal,
        })
      })
      .then((response) => {
        if (controller.signal.aborted) return
        if (response.mode !== 'page') throw Error('page response expected')
        fail(undefined)
        display({ ...response, key })
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(key)
      })
    return () => controller.abort()
  }, [key, queryKey, page, pageSize])
  const loading = result?.key !== key && failed !== key
  return (
    <section className="ui-collection" aria-busy={loading}>
      <div role="status">
        {loading
          ? 'Загрузка…'
          : failed === key
            ? 'Не удалось загрузить страницу'
            : !result?.items.length
              ? 'Нет данных'
              : ''}
      </div>
      {failed === key && <Button onClick={() => retry((i) => i + 1)}>Повторить</Button>}
      {result?.key === key &&
        result.items.map((item) => (
          <div className="ui-item" key={getKey(item)}>
            {renderItem(item)}
          </div>
        ))}
      <Pagination
        page={page}
        total={result?.key === key ? result.total : undefined}
        hasNext={result?.key === key && result.hasNext}
        pageSize={pageSize}
        onPageChange={onPageChange}
      />
    </section>
  )
}
