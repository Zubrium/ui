'use client'

import * as React from 'react'
import { Group, Panel, Separator, useGroupRef, type Layout, type GroupImperativeHandle } from 'react-resizable-panels'
import type { CSSProperties, ElementType, ReactNode } from 'react'
import type { Space } from './Stack'
import { cn } from '@/lib/utils'

import { SPACE } from './spacing'
import { BREAKPOINTS } from '@/styles/breakpoints'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import type { LayoutProps } from './polymorphic'
import { layoutsEqual, readStoredLayout, writeStoredLayout } from './panels'

type Ratio = '1/1' | '1/2' | '2/1' | '2/3' | '3/2'
type Collapse = 'md' | 'lg' | 'never'
type Align = 'start' | 'center' | 'end' | 'stretch'
type Orientation = 'horizontal' | 'vertical'
type HandleVariant = 'line' | 'grip'

export interface SplitPanelProps {
  children?: ReactNode
  defaultSize?: number | string
  minSize?: number | string
  maxSize?: number | string
  collapsible?: boolean
  collapsedSize?: number | string
  id?: string
  className?: string
}

export interface SplitHandleProps {
  variant?: HandleVariant
  disabled?: boolean
  className?: string
}

type SplitOptions = {
  ratio?: Ratio
  collapse?: Collapse
  gap?: Space
  align?: Align
  'data-part'?: string
  children?: ReactNode
  /** Enable drag-resize (uses react-resizable-panels). */
  resizable?: boolean
  orientation?: Orientation
  /** Controlled layout as percentages by panel id ("0","1" or custom ids). */
  sizes?: Layout
  defaultSizes?: Layout
  onSizesChange?: (sizes: Layout) => void
  /** Persist sizes in localStorage. */
  storageKey?: string
  handle?: HandleVariant
  disabled?: boolean
}
export type SplitProps<C extends ElementType = 'div'> = LayoutProps<C, SplitOptions>

const RATIO: Record<Ratio, string> = {
  '1/1': 'minmax(0, 1fr) minmax(0, 1fr)',
  '1/2': 'minmax(0, 1fr) minmax(0, 2fr)',
  '2/1': 'minmax(0, 2fr) minmax(0, 1fr)',
  '2/3': 'minmax(0, 2fr) minmax(0, 3fr)',
  '3/2': 'minmax(0, 3fr) minmax(0, 2fr)',
}
const ALIGN = { start: 'start', center: 'center', end: 'end', stretch: 'stretch' } as const

function useIsCollapsed(collapse: Collapse): boolean {
  const query = collapse === 'md' ? `(max-width: ${BREAKPOINTS.md})` : collapse === 'lg' ? `(max-width: ${BREAKPOINTS.lg})` : null
  return useMediaQuery(query)
}

const SplitPanelMarker = ({ children }: SplitPanelProps) => <>{children}</>
SplitPanelMarker.displayName = 'SplitPanel'
const SplitHandleMarker = (_props: SplitHandleProps) => { void _props; return null }
SplitHandleMarker.displayName = 'SplitHandle'

function isPanelElement(child: React.ReactNode): child is React.ReactElement<SplitPanelProps> {
  return React.isValidElement(child) && (child.type === SplitPanelMarker || (child.type as { displayName?: string })?.displayName === 'SplitPanel')
}
function isHandleElement(child: React.ReactNode): child is React.ReactElement<SplitHandleProps> {
  return React.isValidElement(child) && (child.type === SplitHandleMarker || (child.type as { displayName?: string })?.displayName === 'SplitHandle')
}

function SplitHandleView({ variant = 'line', disabled, className }: SplitHandleProps) {
  return (
    <Separator
      disabled={disabled}
      className={cn(
        'group relative flex shrink-0 items-center justify-center bg-input ui-focus data-[separator=hover]:bg-primary/40 data-[separator=active]:bg-primary/60',
        'data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=horizontal]:cursor-row-resize',
        'data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px data-[orientation=vertical]:cursor-col-resize',
        'after:absolute after:content-[""] data-[orientation=horizontal]:after:inset-x-0 data-[orientation=horizontal]:after:-inset-y-1 data-[orientation=vertical]:after:inset-y-0 data-[orientation=vertical]:after:-inset-x-1',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      {variant === 'grip' ? (
        <div className="z-10 flex h-4 w-3 items-center justify-center rounded-full border bg-card group-data-[orientation=horizontal]:rotate-90">
          <svg width="8" height="10" viewBox="0 0 8 10" fill="currentColor" className="text-muted-foreground" aria-hidden="true">
            <circle cx="2" cy="2" r="1" /><circle cx="6" cy="2" r="1" /><circle cx="2" cy="5" r="1" /><circle cx="6" cy="5" r="1" /><circle cx="2" cy="8" r="1" /><circle cx="6" cy="8" r="1" />
          </svg>
        </div>
      ) : null}
    </Separator>
  )
}

function ratioToDefaultSizes(ratio: Ratio): Layout {
  const map: Record<Ratio, [number, number]> = { '1/1': [50, 50], '1/2': [33.34, 66.66], '2/1': [66.66, 33.34], '2/3': [40, 60], '3/2': [60, 40] }
  const [a, b] = map[ratio]
  return { '0': a, '1': b }
}

function SplitRoot<C extends ElementType = 'div'>({
  as,
  ratio = '1/1',
  collapse = 'md',
  gap = 'lg',
  align = 'start',
  children,
  className,
  style: userStyle,
  resizable = false,
  orientation = 'horizontal',
  sizes,
  defaultSizes,
  onSizesChange,
  storageKey,
  handle = 'line',
  disabled = false,
  ...rest
}: SplitProps<C>) {
  const Tag: ElementType = as ?? 'div'
  const isCollapsed = useIsCollapsed(collapse)
  const groupRef = useGroupRef()
  const lastAppliedRef = React.useRef<Layout | undefined>(undefined)

  const childArray = React.Children.toArray(children)
  const hasCompoundPanels = childArray.some(isPanelElement)
  const isResizableMode = resizable || hasCompoundPanels
  const isCollapsedMode = isResizableMode && collapse !== 'never' && isCollapsed

  // Build panels/handles (computed for hooks; only used in resizable mode)
  type PanelConf = { id: string; props: SplitPanelProps; content: ReactNode }
  type Item = { kind: 'panel'; panel: PanelConf } | { kind: 'handle'; props: SplitHandleProps }

  let items: Item[] = []
  if (hasCompoundPanels) {
    for (const child of childArray) {
      if (isPanelElement(child)) {
        const id = child.props.id ?? String(items.filter((i) => i.kind === 'panel').length)
        items.push({ kind: 'panel', panel: { id, props: child.props, content: child.props.children } })
      } else if (isHandleElement(child)) {
        items.push({ kind: 'handle', props: child.props })
      }
    }
  } else {
    const panels = childArray.filter(Boolean)
    panels.forEach((child, i) => {
      if (i > 0) items.push({ kind: 'handle', props: { variant: handle } })
      items.push({ kind: 'panel', panel: { id: String(i), props: {}, content: child as ReactNode } })
    })
  }

  // ensure handles between panels
  const normalized: Item[] = []
  let panelCount = 0
  for (const item of items) {
    if (item.kind === 'panel') {
      if (panelCount > 0 && (normalized.length === 0 || normalized[normalized.length - 1].kind !== 'handle')) {
        normalized.push({ kind: 'handle', props: { variant: handle } })
      }
      normalized.push(item)
      panelCount++
    } else if (panelCount > 0) normalized.push(item)
  }
  while (normalized.length > 0 && normalized[normalized.length - 1].kind === 'handle') normalized.pop()
  items = normalized

  const panelIds = items.filter((i): i is { kind: 'panel'; panel: PanelConf } => i.kind === 'panel').map((i) => i.panel.id)
  const stored = readStoredLayout(storageKey)
  const ratioSizes = Object.values(ratioToDefaultSizes(ratio))
  const baseDefault = defaultSizes ?? (panelIds.length === 2
    ? Object.fromEntries(panelIds.map((id, index) => [id, ratioSizes[index]]))
    : Object.fromEntries(panelIds.map((id) => [id, 100 / Math.max(panelIds.length, 1)])))
  const hasPanelDefaults = items.some((item) => item.kind === 'panel' && item.panel.props.defaultSize !== undefined)
  const resolvedDefault: Layout | undefined = sizes ?? (stored && panelIds.every((id) => id in stored)
    ? stored : hasPanelDefaults && !defaultSizes ? undefined : baseDefault)

  // controlled sizes via imperative API
  React.useEffect(() => {
    if (!sizes || !isResizableMode || isCollapsedMode) return
    if (layoutsEqual(lastAppliedRef.current, sizes)) return
    const handleApi = groupRef.current as GroupImperativeHandle | null
    if (!handleApi) return
    lastAppliedRef.current = sizes
    handleApi.setLayout(sizes)
  }, [sizes, groupRef, isResizableMode, isCollapsedMode])

  // Static layouts use CSS viewport queries. The ratio applies whenever expanded.
  if (!isResizableMode) {
    const style: CSSProperties = {
      display: 'grid', alignItems: ALIGN[align], gap: SPACE[gap],
      '--split-template': RATIO[ratio], ...userStyle,
    } as CSSProperties
    return <Tag {...rest} className={cn('ui-split', className)} data-collapse={collapse}
      data-orientation={orientation} style={style}>{children}</Tag>
  }

  // Collapsed responsive mode: stack vertically, no resize
  if (isCollapsedMode) {
    const style: CSSProperties = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: SPACE[gap], alignItems: ALIGN[align] }
    const content = childArray.filter((c) => !isHandleElement(c)).map((c, i) => {
      if (isPanelElement(c)) return <div key={c.props.id ?? i} className={c.props.className}>{c.props.children}</div>
      return <div key={i}>{c as ReactNode}</div>
    })
    return <Tag {...rest} style={{ ...style, ...userStyle }} className={className}>{content}</Tag>
  }

  const handleLayoutChanged = (layout: Layout) => {
    lastAppliedRef.current = layout
    writeStoredLayout(storageKey, layout)
    onSizesChange?.(layout)
  }

  // gap simulation: apply padding on panel wrappers except edges; simpler: use wrapper gap via CSS vars is not supported.
  // We'll use padding on each panel content based on orientation.
  const gapValue = SPACE[gap]

  return (
    <Tag {...rest} className={className} style={{ minWidth: 0, minHeight: 0, ...userStyle }}>
      <Group
        groupRef={groupRef}
        orientation={orientation}
        defaultLayout={resolvedDefault}
        onLayoutChanged={handleLayoutChanged}
        disabled={disabled}
        className={cn('min-h-0 min-w-0', orientation === 'vertical' ? 'min-h-[200px]' : 'w-full')}
      >
        {items.map((item, idx) => {
          if (item.kind === 'handle') {
            return <SplitHandleView key={`h-${idx}`} variant={item.props.variant ?? handle} disabled={item.props.disabled ?? disabled} className={item.props.className} />
          }
          const p = item.panel
          const isFirst = panelIds[0] === p.id
          const isLast = panelIds[panelIds.length - 1] === p.id
          const paddingStyle: CSSProperties = orientation === 'horizontal'
            ? { paddingLeft: isFirst ? 0 : `calc(${gapValue} / 2)`, paddingRight: isLast ? 0 : `calc(${gapValue} / 2)`, height: '100%', width: '100%', minWidth: 0 }
            : { paddingTop: isFirst ? 0 : `calc(${gapValue} / 2)`, paddingBottom: isLast ? 0 : `calc(${gapValue} / 2)`, height: '100%', width: '100%', minHeight: 0 }
          return (
            <Panel
              key={p.id}
              id={p.id}
              defaultSize={p.props.defaultSize}
              minSize={p.props.minSize ?? '10%'}
              maxSize={p.props.maxSize}
              collapsible={p.props.collapsible}
              collapsedSize={p.props.collapsedSize}
              className={cn('min-h-0 min-w-0', p.props.className)}
            >
              <div style={paddingStyle}>{p.content}</div>
            </Panel>
          )
        })}
      </Group>
    </Tag>
  )
}

type SplitComponent = typeof SplitRoot & { Panel: typeof SplitPanelMarker; Handle: typeof SplitHandleMarker }
export const Split = Object.assign(SplitRoot, { Panel: SplitPanelMarker, Handle: SplitHandleMarker }) as SplitComponent
