import { cloneElement, type ReactElement, type ReactNode } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "ui-focus group/button inline-flex shrink-0 items-center justify-center rounded-(--radius-control) border border-transparent bg-clip-padding text-(length:--type-control) font-medium whitespace-nowrap select-none ui-interactive disabled:pointer-events-none disabled:opacity-50 aria-pressed:shadow-(--shadow-pressed) aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "ui-raised bg-primary text-primary-foreground hover:bg-accent-hover active:bg-accent-active aria-expanded:bg-accent-active",
        outline:
          "ui-raised border-border bg-card hover:bg-control-hover active:bg-control-active aria-expanded:bg-control-active",
        secondary:
          "ui-raised bg-secondary text-secondary-foreground hover:bg-control-hover active:bg-control-active aria-expanded:bg-control-active",
        ghost:
          "hover:bg-surface-hover active:bg-control-active aria-expanded:bg-control-active",
        destructive:
          "bg-destructive-surface text-destructive hover:bg-destructive-hover active:bg-destructive-hover",
        link: "text-accent-link underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-(--control-md) gap-2 px-5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-(--control-xs) gap-1 px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-(--control-sm) gap-1 px-2.5 text-(length:--type-compact) in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-(--control-lg) gap-2 px-6 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-(--control-md)",
        "icon-xs":
          "size-(--control-xs) in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-(--control-sm) in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-(--control-lg)",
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
      data-variant={variant}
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
