'use client'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { useLayoutEffect, useState, type CSSProperties } from 'react'
import { withStateClassName } from '@/lib/utils'

function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={withStateClassName('flex flex-col gap-4 data-[orientation=vertical]:flex-row', className)}
      {...props}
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
