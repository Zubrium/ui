import type { ReactElement, ReactNode } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './SheetSurface'

export type OverlayMode = 'dialog' | 'sheet' | 'alert'
export type OverlayProps = {
  mode: OverlayMode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: ReactElement
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  actions?: ReactNode
  onAction?: () => void
  actionLabel?: ReactNode
  cancelLabel?: ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
}

function OverlayRoot({
  mode,
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  actions,
  onAction,
  actionLabel = 'Подтвердить',
  cancelLabel = 'Отмена',
  side,
}: OverlayProps) {
  if (mode === 'alert') {
    return (
      <AlertDialog open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        {trigger && <AlertDialogTrigger render={trigger} />}
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
          </AlertDialogHeader>
          {children}
          <AlertDialogFooter>
            {actions ?? <>
              <AlertDialogCancel>{cancelLabel}</AlertDialogCancel>
              <AlertDialogAction onClick={onAction}>{actionLabel}</AlertDialogAction>
            </>}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  }

  if (mode === 'sheet') {
    return (
      <Sheet open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        {trigger && <SheetTrigger render={trigger} />}
        <SheetContent side={side}>
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            {description && <SheetDescription>{description}</SheetDescription>}
          </SheetHeader>
          {children}
          {actions}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Dialog open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
        {actions}
      </DialogContent>
    </Dialog>
  )
}

export { OverlayRoot as Overlay }
