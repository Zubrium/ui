import type { Ref } from 'react'
import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { withStateClassName } from '@/lib/utils'

function Slider<Value extends number | readonly number[]>({ className, ...props }: SliderPrimitive.Root.Props<Value> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={withStateClassName('grid gap-2 text-sm data-disabled:text-muted-foreground data-disabled:[&_[data-slot=slider-control]]:opacity-50', className)}
      {...props}
    />
  )
}

function SliderLabel({ className, ...props }: SliderPrimitive.Label.Props) {
  return <SliderPrimitive.Label data-slot="slider-label" className={withStateClassName('font-medium', className)} {...props} />
}

function SliderValue({ className, ...props }: SliderPrimitive.Value.Props) {
  return <SliderPrimitive.Value data-slot="slider-value" className={withStateClassName('text-muted-foreground tabular-nums', className)} {...props} />
}

function SliderControl({ className, ...props }: SliderPrimitive.Control.Props) {
  return (
    <SliderPrimitive.Control
      data-slot="slider-control"
      className={withStateClassName('relative flex min-h-8 w-full touch-none cursor-pointer items-center select-none data-disabled:cursor-not-allowed data-[orientation=vertical]:min-h-32 data-[orientation=vertical]:w-8 data-[orientation=vertical]:justify-center', className)}
      {...props}
    />
  )
}

function SliderTrack({ className, ...props }: SliderPrimitive.Track.Props) {
  return (
    <SliderPrimitive.Track
      data-slot="slider-track"
      className={withStateClassName('relative h-2 w-full rounded-full bg-control-active data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2', className)}
      {...props}
    />
  )
}

function SliderIndicator({ className, ...props }: SliderPrimitive.Indicator.Props) {
  return <SliderPrimitive.Indicator data-slot="slider-indicator" className={withStateClassName('h-full rounded-full bg-primary data-[orientation=vertical]:w-full', className)} {...props} />
}

function SliderThumb({ className, ...props }: SliderPrimitive.Thumb.Props) {
  return (
    <SliderPrimitive.Thumb
      data-slot="slider-thumb"
      className={withStateClassName('size-(--target-min) rounded-full bg-foreground shadow-(--shadow-moving) transition-shadow has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-(--focus-offset) has-[:focus-visible]:outline-ring', className)}
      {...props}
    />
  )
}

export { Slider, SliderLabel, SliderValue, SliderControl, SliderTrack, SliderIndicator, SliderThumb }
