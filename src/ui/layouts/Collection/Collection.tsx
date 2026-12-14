import { lazy, Suspense, type CSSProperties, type ReactNode } from 'react'
import { PagedList, InfiniteScroll, Pagination } from './lists'
import type { LoadPage } from '../../components/shared/contracts'
import type { CarouselProps } from './carousel'
import type { VirtualCollectionProps } from './virtual'

const CarouselView = lazy(() => import('./carousel').then((module) => ({ default: module.Carousel })))
const VirtualView = lazy(() => import('./virtual').then((module) => ({ default: module.VirtualCollection })))

export type CollectionView = 'grid' | 'list' | 'carousel'
export type CollectionPageSource<T> = {
  mode: 'page'
  queryKey: string
  page: number
  pageSize?: number
  loadPage: LoadPage<T>
  onPageChange: (page: number) => void
}
export type CollectionCursorSource<T> = {
  mode: 'cursor'
  queryKey: string
  loadPage: LoadPage<T>
  initialCursor?: string
  auto?: boolean
  height?: number
}
export type CollectionSource<T> = CollectionPageSource<T> | CollectionCursorSource<T>

type LocalPagination = {
  page: number
  pageSize?: number
  total?: number
  hasNext?: boolean
  onPageChange: (page: number) => void
}

type CollectionBase<T> = {
  getKey: (item: T) => string
  renderItem: (item: T) => ReactNode
  view?: CollectionView
  'aria-label'?: string
  className?: string
  empty?: ReactNode
  style?: CSSProperties
  pagination?: LocalPagination
  carousel?: Omit<CarouselProps, 'slides' | 'label'>
  virtual?: boolean | Pick<VirtualCollectionProps<T>, 'height' | 'estimate' | 'overscan' | 'restore' | 'onPosition'>
}

export type CollectionProps<T> = CollectionBase<T> & (
  | { items: readonly T[]; source?: never }
  | { items?: never; source: CollectionSource<T> }
)

function Collection<T>({
  items,
  source,
  getKey,
  renderItem,
  view = 'list',
  'aria-label': ariaLabel = 'Коллекция',
  className,
  empty = 'Нет данных',
  style,
  pagination,
  carousel,
  virtual,
}: CollectionProps<T>) {
  if (source?.mode === 'page') {
    return (
      <PagedList
        queryKey={source.queryKey}
        page={source.page}
        pageSize={source.pageSize}
        loadPage={source.loadPage}
        onPageChange={source.onPageChange}
        getKey={getKey}
        renderItem={renderItem}
        view={view === 'carousel' ? 'list' : view}
        aria-label={ariaLabel}
        className={className}
      />
    )
  }

  if (source?.mode === 'cursor') {
    return (
      <InfiniteScroll
        queryKey={source.queryKey}
        initialCursor={source.initialCursor}
        auto={source.auto}
        height={source.height}
        loadPage={source.loadPage}
        getKey={getKey}
        renderItem={renderItem}
        view={view === 'carousel' ? 'list' : view}
        aria-label={ariaLabel}
        className={className}
      />
    )
  }

  const values = items ?? []
  if (view === 'carousel') {
    return values.length ? (
      <Suspense fallback={<div role="status" aria-label="Загрузка карусели" className="ui-skeleton" />}>
        <CarouselView
          {...carousel}
          slides={values.map((item) => <div key={getKey(item)}>{renderItem(item)}</div>)}
          label={ariaLabel}
        />
      </Suspense>
    ) : (
      <section role="region" aria-label={ariaLabel} className={className} style={style}>
        <p role="status">{empty}</p>
      </section>
    )
  }

  if (!values.length) {
    return (
      <section role="region" aria-label={ariaLabel} className={className} style={style}>
        <p role="status">{empty}</p>
      </section>
    )
  }

  const pageSize = pagination?.pageSize ?? values.length
  const start = pagination ? Math.max(0, pagination.page - 1) * pageSize : 0
  const shown = pagination ? values.slice(start, start + pageSize) : values
  const listStyle: CSSProperties = view === 'grid'
    ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 14rem), 1fr))', gap: 'var(--space-md)' }
    : { display: 'grid', gap: 'var(--space-sm)' }

  const content = virtual ? (
    <Suspense fallback={<div role="status">Загрузка элементов…</div>}>
      <VirtualView
        items={shown as readonly unknown[]}
        getKey={(item) => getKey(item as T)}
        renderItem={(item) => renderItem(item as T)}
        {...(typeof virtual === 'object' ? virtual : {})}
      />
    </Suspense>
  ) : (
    <div role="list" style={listStyle}>
      {shown.map((item) => <div role="listitem" key={getKey(item)}>{renderItem(item)}</div>)}
    </div>
  )

  return (
    <section role="region" aria-label={ariaLabel} className={className} style={style}>
      {content}
      {pagination && (
        <Pagination
          page={pagination.page}
          total={pagination.total ?? values.length}
          pageSize={pageSize}
          hasNext={pagination.hasNext}
          onPageChange={pagination.onPageChange}
        />
      )}
    </section>
  )
}

export { Collection }
