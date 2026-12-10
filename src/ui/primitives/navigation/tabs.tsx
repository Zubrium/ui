'use client'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { withStateClassName } from '@/lib/utils'

function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return <TabsPrimitive.Root data-slot="tabs" className={withStateClassName('flex flex-col gap-4 data-[orientation=vertical]:flex-row', className)} {...props} />
}

function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={withStateClassName(
        'inline-flex min-h-10 w-fit max-w-full flex-wrap items-center gap-1 rounded-lg border border-border bg-muted p-1 text-muted-foreground data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
        className,
      )}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={withStateClassName(
        'ui-focus inline-flex min-h-8 items-center justify-center rounded-md border border-transparent px-4 py-1 text-sm font-medium transition-colors duration-(--duration-fast) hover:bg-surface-hover disabled:pointer-events-none disabled:opacity-50 data-selected:border-border data-selected:bg-selection data-selected:text-foreground',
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
