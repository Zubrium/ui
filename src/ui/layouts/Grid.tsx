'use client'

import * as React from 'react'
import { Group, Panel, Separator, useGroupRef, type Layout, type GroupImperativeHandle } from 'react-resizable-panels'
import type { CSSProperties, ElementType, ReactNode } from 'react'
import type { Space } from './Stack'
import type { LayoutProps } from './polymorphic'
import { isResponsive, responsiveStyle, useResponsiveValue, type Responsive } from './responsive'
import { cn } from '@/lib/utils'

import { SPACE } from './spacing'
import { BREAKPOINTS } from '@/styles/breakpoints'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { layoutsEqual, readStoredLayout, writeStoredLayout } from './panels'

type MinColumnWidth = 'sm' | 'md' | 'lg'
type Align = 'start' | 'center' | 'end' | 'stretch'
type HandleVariant = 'line' | 'grip'

export interface GridItemProps {
  children?: ReactNode
  id?: string
  defaultSize?: number | string
  minSize?: number | string
  maxSize?: number | string
  collapsible?: boolean
  collapsedSize?: number | string
  className?: string
}

type Columns = 1 | 2 | 3 | 4
type GridOptions = {
  columns?: Responsive<Columns>
  minColumnWidth?: MinColumnWidth
  gap?: Space
  align?: Align
  'data-part'?: string
  children?: ReactNode
  /** Enable drag-resize between columns (works when columns are fixed, not auto-fit). */
  resizable?: boolean
  /** Controlled layout as percentages by panel id ("0","1" ... or custom ids). */
  sizes?: Layout
  defaultSizes?: Layout
  onSizesChange?: (sizes: Layout) => void
  storageKey?: string
  handle?: HandleVariant
  disabled?: boolean
}
export type GridProps<C extends ElementType = 'div'> = LayoutProps<C, GridOptions>

const ALIGN = { start: 'start', center: 'center', end: 'end', stretch: 'stretch' } as const
const MIN = { sm: '16rem', md: '20rem', lg: '24rem' } as const

const GridItemMarker = ({ children }: GridItemProps) => <>{children}</>
GridItemMarker.displayName = 'GridItem'
function isItemElement(child: React.ReactNode): child is React.ReactElement<GridItemProps> {
  return React.isValidElement(child) && (child.type === GridItemMarker || (child.type as { displayName?: string })?.displayName === 'GridItem')
}

function GridHandle({ variant = 'line', disabled, className }: { variant?: HandleVariant; disabled?: boolean; className?: string }) {
  return (
    <Separator
      disabled={disabled}
      className={cn(
        'group relative flex shrink-0 items-center justify-center bg-input ui-focus data-[separator=hover]:bg-primary/40 data-[separator=active]:bg-primary/60',
        'h-full w-px cursor-col-resize',
        'after:absolute after:inset-y-0 after:-inset-x-1 after:content-[""]',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      {variant === 'grip' ? (
        <div className="z-10 flex h-4 w-3 items-center justify-center rounded-full border bg-card ">
          <svg width="8" height="10" viewBox="0 0 8 10" fill="currentColor" className="text-muted-foreground" aria-hidden="true">
            <circle cx="2" cy="2" r="1" /><circle cx="6" cy="2" r="1" /><circle cx="2" cy="5" r="1" /><circle cx="6" cy="5" r="1" /><circle cx="2" cy="8" r="1" /><circle cx="6" cy="8" r="1" />
          </svg>
        </div>
      ) : null}
    </Separator>
  )
}

/** Standard grid. Use `minColumnWidth` for responsive auto-fit grids. Can be resizable for fixed-column grids. */
function GridRoot<C extends ElementType = 'div'>({
  as,
  columns = 1,
  minColumnWidth,
  gap = 'md',
  align = 'stretch',
  children,
  className,
  style: userStyle,
  resizable = false,
  sizes,
  defaultSizes,
  onSizesChange,
  storageKey,
  handle = 'line',
  disabled = false,
  ...rest
}: GridProps<C>) {
  const Tag: ElementType = as ?? 'div'
  const currentColumns = useResponsiveValue(columns, resizable && !minColumnWidth)
  const groupRef = useGroupRef()
  const lastAppliedRef = React.useRef<Layout | undefined>(undefined)
  const isNarrowFixed = useMediaQuery(`(max-width: ${BREAKPOINTS.md})`)

  const childArray = React.Children.toArray(children)
  const hasItems = childArray.some(isItemElement)
  const items = hasItems
    ? childArray.filter(isItemElement).map((el, i) => ({ id: el.props.id ?? String(i), props: el.props, content: el.props.children as ReactNode }))
    : childArray.filter(Boolean).map((child, i) => ({ id: String(i), props: {} as GridItemProps, content: child as ReactNode }))
  const canResize = resizable && !minColumnWidth && currentColumns > 1 &&
    items.length === currentColumns && (isResponsive(columns) || !isNarrowFixed)

  const panelIds = items.map((i) => i.id)
  const stored = readStoredLayout(storageKey)
  const even = 100 / Math.max(items.length, 1)
  const baseDefault: Layout = defaultSizes ?? Object.fromEntries(panelIds.map((id) => [id, even]))
  const resolvedDefault: Layout = sizes ? sizes : (stored && panelIds.every((id) => id in stored) ? stored : baseDefault)

  React.useEffect(() => {
    if (!sizes || !canResize) return
    if (layoutsEqual(lastAppliedRef.current, sizes)) return
    const handleApi = groupRef.current as GroupImperativeHandle | null
    if (!handleApi) return
    lastAppliedRef.current = sizes
    handleApi.setLayout(sizes)
  }, [sizes, groupRef, canResize])

  if (!canResize) {
    const responsive = isResponsive(columns) && !minColumnWidth
    const templateColumns = minColumnWidth
      ? `repeat(auto-fit, minmax(min(${MIN[minColumnWidth]}, 100%), 1fr))`
      : responsive ? 'repeat(var(--layout-columns), minmax(0, 1fr))'
      : `repeat(var(--layout-fixed-columns, ${columns as number}), minmax(0, 1fr))`
    const style: CSSProperties = {
      display: 'grid', gridTemplateColumns: templateColumns, gap: SPACE[gap], alignItems: ALIGN[align],
      ...(responsive && responsiveStyle('columns', columns, String)), ...userStyle,
    }
    // when resizable requested but collapsed due to narrow width, still render children stacked in grid
    const content = React.Children.toArray(children).map((child, i) => {
      if (isItemElement(child)) return <div key={child.props.id ?? i} className={child.props.className}>{child.props.children}</div>
      return <React.Fragment key={i}>{child as ReactNode}</React.Fragment>
    })
    return <Tag {...rest} style={style} className={cn(responsive ? 'ui-responsive-grid' : !minColumnWidth && columns !== 1 && 'ui-fixed-grid', className)}>{hasGridItems(children) ? content : children}</Tag>
  }

  const handleLayoutChanged = (layout: Layout) => {
    lastAppliedRef.current = layout
    writeStoredLayout(storageKey, layout)
    onSizesChange?.(layout)
  }

  const gapValue = SPACE[gap]

  return (
    <Tag {...rest} className={className} style={{ minWidth: 0, ...userStyle }}>
      <Group
        groupRef={groupRef}
        orientation="horizontal"
        defaultLayout={sizes ? sizes : resolvedDefault}
        onLayoutChanged={handleLayoutChanged}
        disabled={disabled}
        className="min-h-0 min-w-0 w-full"
      >
        {items.flatMap((item, index) => {
          const isFirst = index === 0
          const isLast = index === items.length - 1
          const paddingStyle: CSSProperties = {
            paddingLeft: isFirst ? 0 : `calc(${gapValue} / 2)`,
            paddingRight: isLast ? 0 : `calc(${gapValue} / 2)`,
            height: '100%',
            width: '100%',
            minWidth: 0,
            display: 'grid',
            alignItems: ALIGN[align],
          }
          const panel = (
            <Panel
              key={item.id}
              id={item.id}
              defaultSize={item.props.defaultSize}
              minSize={item.props.minSize ?? '10%'}
              maxSize={item.props.maxSize}
              collapsible={item.props.collapsible}
              collapsedSize={item.props.collapsedSize}
              className={cn('min-h-0 min-w-0', item.props.className)}
            >
              <div style={paddingStyle}>{item.content}</div>
            </Panel>
          )
          if (isLast) return [panel]
          return [panel, <GridHandle key={`h-${item.id}`} variant={handle} disabled={disabled} />]
        })}
      </Group>
    </Tag>
  )
}

function hasGridItems(children: ReactNode): boolean {
  return React.Children.toArray(children).some(isItemElement)
}

type GridComponent = typeof GridRoot & { Item: typeof GridItemMarker }
export const Grid = Object.assign(GridRoot, { Item: GridItemMarker }) as GridComponent
