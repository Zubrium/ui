import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { withStateClassName } from '@/lib/utils'

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={withStateClassName(
        'ui-focus group/switch inline-flex h-7 w-11 shrink-0 cursor-pointer items-center rounded-full border border-input bg-control p-[3px] transition-colors duration-(--duration-fast) hover:bg-control-hover data-checked:border-primary data-checked:bg-primary data-checked:hover:bg-accent-hover data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none ui-raised size-5 rounded-full bg-foreground transition-transform duration-(--duration-fast) group-data-checked/switch:translate-x-4 group-data-checked/switch:bg-primary-foreground rtl:group-data-checked/switch:-translate-x-4"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
