import { usePortalTheme } from '@/styles/theme'
import type { ComponentProps } from 'react'
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import { cn, withStateClassName } from '@/lib/utils'
import { Button } from '../../primitives/actions/button'
import { DialogDescription, DialogHeader, DialogOverlay, DialogTitle, dialogPopupClassName } from './dialog'

const AlertDialog = AlertDialogPrimitive.Root

function AlertDialogTrigger(props: AlertDialogPrimitive.Trigger.Props) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
}

function AlertDialogContent({ className, ...props }: AlertDialogPrimitive.Popup.Props) {
  return (
    <AlertDialogPrimitive.Portal {...usePortalTheme()}>
      <DialogOverlay data-slot="alert-dialog-overlay" />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        className={withStateClassName(dialogPopupClassName, className)}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  )
}

function AlertDialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-dialog-footer" className={cn('flex flex-col gap-2 sm:flex-row sm:justify-end', className)} {...props} />
}

function AlertDialogCancel(props: AlertDialogPrimitive.Close.Props) {
  return <AlertDialogPrimitive.Close data-slot="alert-dialog-cancel" render={<Button variant="outline" />} {...props} />
}

function AlertDialogAction(props: AlertDialogPrimitive.Close.Props) {
  return <AlertDialogPrimitive.Close data-slot="alert-dialog-action" render={<Button variant="destructive" />} {...props} />
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  DialogDescription as AlertDialogDescription,
  AlertDialogFooter,
  DialogHeader as AlertDialogHeader,
  DialogTitle as AlertDialogTitle,
  AlertDialogTrigger,
}
