import { cloneElement, type ReactElement, type ReactNode } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "ui-focus group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap select-none transition-colors duration-(--duration-fast) disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-accent-hover active:bg-accent-active aria-expanded:bg-accent-active",
        outline:
          "border-border bg-card hover:bg-control-hover active:bg-control-active aria-expanded:bg-control-active",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-control-hover active:bg-control-active aria-expanded:bg-control-active",
        ghost:
          "hover:bg-surface-hover active:bg-control-active aria-expanded:bg-control-active",
        destructive:
          "bg-destructive-surface text-destructive hover:bg-destructive-hover active:bg-destructive-hover",
        link: "text-accent-link underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-2 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 gap-2 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

type ButtonLinkProps = VariantProps<typeof buttonVariants> & {
  render: ReactElement<{ className?: string; children?: ReactNode; 'data-part'?: string }>
  className?: string
  'data-part'?: string
  children: ReactNode
}

function ButtonLink({
  render,
  className,
  variant = "default",
  size = "default",
  children,
  'data-part': dataPart,
}: ButtonLinkProps) {
  return cloneElement(render, {
    className: cn(buttonVariants({ variant, size }), render.props.className, className),
    'data-part': dataPart,
    children,
  })
}

export { Button, ButtonLink, buttonVariants }
