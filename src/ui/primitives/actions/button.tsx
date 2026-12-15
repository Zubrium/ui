import { cloneElement, type ReactElement, type ReactNode } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const primaryAction = "ui-raised bg-primary text-primary-foreground hover:bg-accent-hover active:bg-accent-active aria-expanded:bg-accent-active"

const buttonVariants = cva(
  "ui-choice ui-focus group/button inline-flex min-w-0 max-w-full items-center justify-center rounded-(--radius-control) border-transparent text-(length:--type-control) font-control whitespace-normal text-center [overflow-wrap:anywhere] select-none ui-interactive disabled:pointer-events-none disabled:opacity-50 aria-invalid:border aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: primaryAction,
        primary: primaryAction,
        neutral: "ui-raised bg-control text-foreground hover:bg-control-hover active:bg-control-active",
        outline:
          "ui-raised border border-border bg-card hover:bg-control-hover active:bg-control-active aria-expanded:bg-control-active",
        secondary:
          "ui-raised bg-selection text-accent-link hover:bg-selection-hover active:bg-selection-hover aria-expanded:bg-selection-hover",
        ghost:
          "hover:bg-surface-hover active:bg-control-active aria-expanded:bg-control-active",
        destructive:
          "ui-raised bg-destructive text-destructive-foreground hover:brightness-95 active:brightness-90",
        link: "text-accent-link underline-offset-4 hover:underline",
      },
      size: {
        default:
          "min-h-(--control-md) py-1 gap-2 px-5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "min-h-(--control-xs) py-0.5 gap-1 px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-(--control-sm) py-1 gap-1 px-2.5 text-(length:--type-compact) in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "min-h-(--control-lg) py-1 gap-2 px-6 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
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
