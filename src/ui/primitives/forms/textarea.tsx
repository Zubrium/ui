import * as React from 'react'
import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'ui-control flex min-h-24 w-full rounded-lg px-4 py-2 text-base placeholder:text-muted-foreground md:text-sm',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
