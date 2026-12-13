'use client'

import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import { withStateClassName } from '@/lib/utils'

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return <RadioGroupPrimitive data-slot="radio-group" className={withStateClassName('grid gap-4', className)} {...props} />
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={withStateClassName(
        'ui-choice ui-toggle inline-grid size-(--target-min) place-items-center rounded-full',
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="size-3 rounded-full motion-safe:data-starting-style:scale-50 transition-transform duration-(--duration-toggle)"
      />
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioGroupItem }
