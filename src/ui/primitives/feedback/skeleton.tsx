import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

function Skeleton({ className, style, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('rounded-full bg-control-active motion-safe:animate-[ui-sheen_var(--duration-loading)_ease-in-out_infinite]', className)}
      style={style as CSSProperties}
      {...props}
    />
  )
}

export { Skeleton }
