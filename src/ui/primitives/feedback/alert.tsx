import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const alertVariants = cva('relative grid gap-1 rounded-2xl border px-5 py-4 shadow-(--shadow-edge) text-sm', {
  variants: {
    variant: {
      default: 'border-border bg-muted text-foreground',
      info: 'border-info/30 bg-info/8 text-info',
      success: 'border-success/30 bg-success/8 text-success',
      warning: 'border-warning/30 bg-warning/8 text-warning',
      destructive: 'border-destructive/30 bg-destructive-surface text-destructive',
    },
  },
  defaultVariants: { variant: 'default' },
})

function Alert({ className, variant, ...props }: ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  return <div data-slot="alert" className={cn(alertVariants({ variant }), className)} {...props} />
}

function AlertTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-title" className={cn('font-semibold', className)} {...props} />
}

function AlertDescription({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-description" className={cn('text-foreground', className)} {...props} />
}

export { Alert, AlertTitle, AlertDescription }
