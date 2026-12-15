'use client'

import { Toast } from '@base-ui/react/toast'
import { XIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { buttonVariants } from '../actions/button'
import { usePortalTheme } from '@/styles/theme'

function ToastProvider({ ...props }: Toast.Provider.Props) {
  return <Toast.Provider data-slot="toast-provider" {...props} />
}

function ToastViewport({ className, portalContainer, ...props }: Toast.Viewport.Props & {
  portalContainer?: Toast.Portal.Props['container']
}) {
  const theme = usePortalTheme()
  return (
    <Toast.Portal {...theme} container={portalContainer}>
      <Toast.Viewport
        data-slot="toast-viewport"
        className={cn(
          'fixed top-auto right-4 bottom-4 ui-layer-toast flex w-[calc(100%-2rem)] max-w-[360px] flex-col gap-2 outline-none',
          className,
        )}
        {...props}
      />
    </Toast.Portal>
  )
}

function ToastRoot({ className, ...props }: Toast.Root.Props) {
  return (
    <Toast.Root
      data-slot="toast"
      className={cn(
        'ui-overlay-surface group/toast grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-2xl p-4 text-sm text-popover-foreground transition-[translate,opacity] duration-(--duration-base) data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-safe:data-[starting-style]:translate-y-2 motion-safe:data-[ending-style]:translate-y-2',
        className,
      )}
      {...props}
    />
  )
}

function ToastTitle({ className, ...props }: Toast.Title.Props) {
  return <Toast.Title data-slot="toast-title" className={cn('font-medium', className)} {...props} />
}

function ToastDescription({ className, ...props }: Toast.Description.Props) {
  return (
    <Toast.Description
      data-slot="toast-description"
      className={cn('text-muted-foreground', className)}
      {...props}
    />
  )
}

function ToastAction({ className, ...props }: Toast.Action.Props) {
  return (
    <Toast.Action
      data-slot="toast-action"
      className={cn(buttonVariants({ size: 'sm', variant: 'outline' }), className)}
      {...props}
    />
  )
}

function ToastClose({ className, ...props }: Toast.Close.Props) {
  return (
    <Toast.Close
      data-slot="toast-close"
      className={cn(
        'ui-dismiss',
        className,
      )}
      aria-label="Закрыть"
      {...props}
    >
      <XIcon className="size-4" />
    </Toast.Close>
  )
}

const useToast = Toast.useToastManager
export { ToastProvider, ToastViewport, ToastRoot, ToastTitle, ToastDescription, ToastAction, ToastClose, useToast }
