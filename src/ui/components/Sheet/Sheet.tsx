'use client'

import * as React from 'react'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { XIcon } from 'lucide-react'
import { cn, withStateClassName } from '@/lib/utils'
import { DialogOverlay } from '@/ui/primitives/overlays/dialog'

function Sheet({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay(props: DialogPrimitive.Backdrop.Props) {
  return <DialogOverlay data-slot="sheet-overlay" {...props} />
}

function SheetContent({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  side?: 'top' | 'right' | 'bottom' | 'left'
  showCloseButton?: boolean
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <DialogPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={withStateClassName(
          cn(
            'ui-overlay-surface fixed z-(--layer-modal) flex max-h-dvh flex-col gap-4 overflow-auto text-popover-foreground outline-none duration-(--duration-base) motion-safe:data-open:animate-in motion-safe:data-closed:animate-out',
            side === 'right' && 'inset-y-0 right-0 h-full w-3/4 rounded-l-2xl sm:max-w-sm data-closed:slide-out-to-right data-open:slide-in-from-right',
            side === 'left' && 'inset-y-0 left-0 h-full w-3/4 rounded-r-2xl sm:max-w-sm data-closed:slide-out-to-left data-open:slide-in-from-left',
            side === 'top' && 'inset-x-0 top-0 h-auto rounded-b-2xl data-closed:slide-out-to-top data-open:slide-in-from-top',
            side === 'bottom' && 'inset-x-0 bottom-0 h-auto rounded-t-2xl data-closed:slide-out-to-bottom data-open:slide-in-from-bottom',
          ),
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DialogPrimitive.Close
            data-slot="sheet-close"
            className="ui-focus absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-(--duration-fast) hover:bg-surface-hover hover:text-foreground"
            aria-label="Закрыть"
          >
            <XIcon className="size-4" />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="sheet-header" className={cn('flex flex-col gap-1.5 p-4', className)} {...props} />
}

function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="sheet-footer" className={cn('mt-auto flex flex-col gap-2 p-4', className)} {...props} />
}

function SheetTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return <DialogPrimitive.Title data-slot="sheet-title" className={cn('font-semibold text-foreground', className)} {...props} />
}

function SheetDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return <DialogPrimitive.Description data-slot="sheet-description" className={cn('text-sm text-muted-foreground', className)} {...props} />
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  SheetPortal,
  SheetOverlay,
}
