import { Progress as ProgressPrimitive } from '@base-ui/react/progress'
import { withStateClassName } from '@/lib/utils'

function Progress({ className, children, ...props }: ProgressPrimitive.Root.Props) {
  return (
    <ProgressPrimitive.Root data-slot="progress" className={withStateClassName('grid gap-2 text-sm', className)} {...props}>
      {children}
      <ProgressPrimitive.Track data-slot="progress-track" className="h-2 overflow-hidden rounded-full bg-control-active shadow-(--shadow-pressed)">
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className="h-full rounded-full bg-primary transition-[width] duration-(--duration-base) data-indeterminate:w-1/3 motion-safe:data-indeterminate:animate-[ui-progress-indeterminate_var(--duration-loading)_ease-in-out_infinite]"
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return <ProgressPrimitive.Label data-slot="progress-label" className={withStateClassName('font-medium', className)} {...props} />
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return <ProgressPrimitive.Value data-slot="progress-value" className={withStateClassName('text-muted-foreground tabular-nums', className)} {...props} />
}

export { Progress, ProgressLabel, ProgressValue }
