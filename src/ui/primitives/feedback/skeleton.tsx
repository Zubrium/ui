import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

function Skeleton({ className, style, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('rounded-md bg-control-active motion-safe:animate-pulse', className)}
      style={style as CSSProperties}
      {...props}
    />
  )
}

export { Skeleton }
