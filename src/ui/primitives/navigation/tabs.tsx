'use client'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { withStateClassName } from '@/lib/utils'

function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return <TabsPrimitive.Root data-slot="tabs" className={withStateClassName('flex flex-col gap-4 data-[orientation=vertical]:flex-row', className)} {...props} />
}

function TabsList({ children, className, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={withStateClassName(
        'relative isolate inline-flex min-h-10 w-fit max-w-full flex-wrap items-center gap-1 ui-matte bg-(--surface-subtle) rounded-[min(var(--panel-radius),1.75rem)] [corner-shape:round] p-1.5 text-muted-foreground data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
        className,
      )}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator data-slot="tabs-indicator" />
    </TabsPrimitive.List>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={withStateClassName(
        'ui-choice ui-focus inline-flex min-h-(--control-sm) items-center justify-center rounded-full px-4 py-1 text-sm font-medium ui-interactive hover:bg-surface-hover disabled:pointer-events-none disabled:opacity-50',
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
