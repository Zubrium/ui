import * as React from 'react'
import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'ui-entry flex min-h-24 rounded-lg',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
