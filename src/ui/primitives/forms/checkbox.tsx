'use client'

import * as React from 'react'
import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'
import { CheckboxGroup as CheckboxGroupPrimitive } from '@base-ui/react/checkbox-group'
import { CheckIcon, MinusIcon } from 'lucide-react'
import { withStateClassName } from '@/lib/utils'

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={withStateClassName(
        'ui-control group/checkbox peer inline-grid size-(--target-min) shrink-0 place-items-center rounded-sm data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-items-center"
      >
        <CheckIcon aria-hidden className="size-3.5 group-data-indeterminate/checkbox:hidden" />
        <MinusIcon aria-hidden className="hidden size-3.5 group-data-indeterminate/checkbox:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

function CheckboxGroup({ className, ...props }: React.ComponentProps<typeof CheckboxGroupPrimitive>) {
  return <CheckboxGroupPrimitive data-slot="checkbox-group" className={withStateClassName('grid gap-4', className)} {...props} />
}

export { Checkbox, CheckboxGroup }
