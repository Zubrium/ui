'use client'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { withStateClassName } from '@/lib/utils'

type Gesture = {
  pointer: number
  x: number
  y: number
  kind: 'tab' | 'panel'
  list: HTMLElement
  tab: HTMLElement
  rect: DOMRect
  vertical: boolean
  dragging: boolean
}

export type TabsProps = TabsPrimitive.Root.Props & {
  /** Enable dragging the selected tab and swiping panels on touch devices. */
  swipe?: boolean
}

function Tabs({ className, swipe = true, onPointerDown, onPointerMove, onPointerUp, onPointerCancel,
  onLostPointerCapture, onClickCapture, ...props }: TabsProps) {
  const gesture = useRef<Gesture | null>(null)
  const suppressClick = useRef(false)
  const clickTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const clear = () => {
    const current = gesture.current
    if (current) {
      current.list.removeAttribute('data-dragging')
      current.list.style.removeProperty('--tab-drag-x')
      current.list.style.removeProperty('--tab-drag-y')
    }
    gesture.current = null
  }
  const tabsIn = (list: HTMLElement) => Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'))
    .filter(tab => !tab.matches(':disabled, [aria-disabled="true"]'))
  const down = (event: ReactPointerEvent<HTMLElement>) => {
    if (!swipe || event.defaultPrevented || !event.isPrimary || event.button !== 0 || !(event.target instanceof Element)) return
    const root = event.currentTarget
    if (event.target.closest('[data-slot="tabs"]') !== root) return
    const selected = event.target.closest<HTMLElement>('[role="tab"][aria-selected="true"]')
    const panel = event.target.closest('[data-slot="tabs-content"]')
    const list = selected?.closest<HTMLElement>('[role="tablist"]') ??
      (panel ? root.querySelector<HTMLElement>('[role="tablist"]') : null)
    if (!list) return
    if (!selected && (!panel || event.pointerType === 'mouse' ||
      event.target.closest('button, a, input, textarea, select, [contenteditable="true"]'))) return
    const tab = selected ?? list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
    if (!tab) return
    gesture.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY,
      kind: selected ? 'tab' : 'panel', list, tab, rect: tab.getBoundingClientRect(),
      vertical: list.getAttribute('aria-orientation') === 'vertical', dragging: false }
  }
  const move = (event: ReactPointerEvent<HTMLElement>) => {
    const g = gesture.current
    if (!g || g.pointer !== event.pointerId) return
    if (event.pointerType === 'mouse' && event.buttons === 0) { clear(); return }
    const dx = event.clientX - g.x, dy = event.clientY - g.y
    const delta = g.kind === 'tab' && g.vertical ? dy : dx
    const cross = g.kind === 'tab' && g.vertical ? dx : dy
    if (!g.dragging) {
      if (Math.abs(delta) < 7) return
      if (Math.abs(cross) > Math.abs(delta)) { clear(); return }
      g.dragging = true
      event.currentTarget.setPointerCapture(event.pointerId)
      if (g.kind === 'tab') g.list.setAttribute('data-dragging', 'true')
    }
    if (g.kind === 'tab') {
      event.preventDefault()
      const bounds = g.list.getBoundingClientRect(), tab = g.rect
      const offset = g.vertical
        ? Math.max(bounds.top - tab.top, Math.min(delta, bounds.bottom - tab.bottom))
        : Math.max(bounds.left - tab.left, Math.min(delta, bounds.right - tab.right))
      g.list.style.setProperty(g.vertical ? '--tab-drag-y' : '--tab-drag-x', offset + 'px')
    }
  }
  const up = (event: ReactPointerEvent<HTMLElement>) => {
    const g = gesture.current
    if (!g || g.pointer !== event.pointerId) return
    const dx = event.clientX - g.x, dy = event.clientY - g.y
    if (!g.dragging) { clear(); return }
    const tabs = tabsIn(g.list)
    let target: HTMLElement | undefined
    if (g.kind === 'tab') {
      const rect = g.rect
      const center = g.vertical ? rect.top + rect.height / 2 + dy : rect.left + rect.width / 2 + dx
      const distance = (tab: HTMLElement) => {
        const r = tab === g.tab ? g.rect : tab.getBoundingClientRect()
        return Math.abs(center - (g.vertical ? r.top + r.height / 2 : r.left + r.width / 2))
      }
      target = tabs.reduce<HTMLElement | undefined>((best, tab) => !best || distance(tab) < distance(best) ? tab : best, undefined)
    } else if (Math.abs(dx) >= 48) {
      const rtl = getComputedStyle(g.list).direction === 'rtl'
      target = tabs[tabs.indexOf(g.tab) + ((dx < 0) !== rtl ? 1 : -1)]
    }
    clear()
    suppressClick.current = true
    clearTimeout(clickTimer.current)
    clickTimer.current = setTimeout(() => { suppressClick.current = false }, 0)
    if (target && target !== g.tab) target.click()
  }
  useLayoutEffect(() => () => { clearTimeout(clickTimer.current); clear() }, [])
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-swipe={swipe || undefined}
      className={withStateClassName('flex flex-col gap-4 data-[orientation=vertical]:flex-row', className)}
      {...props}
      onPointerDown={event => { onPointerDown?.(event); down(event) }}
      onPointerMove={event => { onPointerMove?.(event); if (!event.defaultPrevented) move(event) }}
      onPointerUp={event => { onPointerUp?.(event); up(event) }}
      onPointerCancel={event => { onPointerCancel?.(event); clear() }}
      onLostPointerCapture={event => {
        onLostPointerCapture?.(event)
        if (event.target === event.currentTarget) clear()
      }}
      onClickCapture={event => {
        if (suppressClick.current && event.detail !== 0) {
          suppressClick.current = false
          event.preventDefault()
          event.stopPropagation()
        } else onClickCapture?.(event)
      }}
    />
  )
}

function TabsList({ children, className, ...props }: TabsPrimitive.List.Props) {
  const [list, setList] = useState<HTMLDivElement | null>(null)
  const [indicator, setIndicator] = useState<{
    x: number
    y: number
    width: number
    height: number
    ready: boolean
  }>({ x: 0, y: 0, width: 0, height: 0, ready: false })
  useLayoutEffect(() => {
    if (!list) return
    let frame = 0
    let active = true
    const measure = () => {
      if (!active) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!active) return
        const selected = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
        if (!selected) return
        const host = list.getBoundingClientRect()
        const tab = selected.getBoundingClientRect()
        setIndicator({
          x: tab.left - host.left + list.scrollLeft,
          y: tab.top - host.top + list.scrollTop,
          width: tab.width,
          height: tab.height,
          ready: true,
        })
      })
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(list)
    const observeTabs = () => {
      resize.disconnect()
      resize.observe(list)
      list.querySelectorAll('[role="tab"]').forEach((tab) => resize.observe(tab))
      measure()
    }
    const mutation = new MutationObserver(observeTabs)
    mutation.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-selected', 'dir', 'class'],
    })
    observeTabs()
    if (list.parentElement) {
      mutation.observe(list.parentElement, {
        attributes: true,
        attributeFilter: ['dir', 'class'],
      })
    }
    mutation.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dir'],
    })
    window.addEventListener('resize', measure)
    window.addEventListener('orientationchange', measure)
    document.fonts?.ready.then(measure)
    document.fonts?.addEventListener('loadingdone', measure)
    return () => {
      active = false
      cancelAnimationFrame(frame)
      resize.disconnect()
      mutation.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('orientationchange', measure)
      document.fonts?.removeEventListener('loadingdone', measure)
    }
  }, [list])
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      ref={setList}
      className={withStateClassName(
        'relative isolate inline-flex min-h-10 w-fit max-w-full flex-wrap items-center gap-1 ui-matte bg-(--surface-subtle) rounded-[min(var(--panel-radius),1.75rem)] [corner-shape:round] p-1.5 text-muted-foreground data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
        className,
      )}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        data-ready={indicator.ready}
        className="z-0"
        style={
          {
            '--active-tab-left': `${indicator.x}px`,
            '--active-tab-top': `${indicator.y}px`,
            '--active-tab-width': `${indicator.width}px`,
            '--active-tab-height': `${indicator.height}px`,
          } as CSSProperties
        }
      />
    </TabsPrimitive.List>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={withStateClassName(
        'ui-choice ui-focus relative z-[1] inline-flex min-h-(--control-sm) items-center justify-center rounded-full px-4 py-1 text-sm font-medium ui-interactive hover:bg-surface-hover disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={withStateClassName('ui-focus min-w-0 flex-1 rounded-md', className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
