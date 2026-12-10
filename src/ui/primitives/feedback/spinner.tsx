import type { ComponentProps } from 'react'
import { LoaderCircleIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

function Spinner({ className, label, ...props }: Omit<ComponentProps<'span'>, 'children'> & { label?: string }) {
  return (
    <span
      data-slot="spinner"
      className={cn('inline-flex size-4 shrink-0 items-center justify-center', className)}
      {...props}
      role={label ? 'status' : undefined}
      aria-hidden={label ? undefined : true}
    >
      <LoaderCircleIcon aria-hidden className="size-full animate-spin motion-reduce:animate-none" />
      {label && <span className="sr-only">{label}</span>}
    </span>
  )
}

export { Spinner }
