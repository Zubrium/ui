import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { withStateClassName } from '@/lib/utils'

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={withStateClassName(
        'ui-choice ui-toggle group/switch inline-flex h-7 w-11 items-center rounded-full p-1',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none size-5 rounded-full bg-foreground shadow-(--shadow-moving) transition-[translate,background-color] duration-(--duration-toggle) ease-out group-data-checked/switch:translate-x-4 rtl:group-data-checked/switch:-translate-x-4"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
