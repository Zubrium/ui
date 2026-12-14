import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "ui-choice ui-focus group/badge inline-flex min-h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border-transparent px-3 py-1 text-xs font-caption whitespace-nowrap transition-colors duration-(--duration-fast) has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive [&>svg]:pointer-events-none [&>svg]:size-4!",
  {
    variants: {
      variant: {
        default: "ui-matte bg-primary text-primary-foreground [&:any-link]:hover:bg-accent-hover",
        secondary:
          "ui-matte bg-selection text-foreground [&:any-link]:hover:bg-selection-hover",
        destructive:
          "ui-matte bg-destructive-surface text-destructive [&:any-link]:hover:bg-destructive-hover",
        outline:
          "border border-border text-foreground [&:any-link]:hover:bg-surface-hover",
        ghost:
          "text-muted-foreground [&:any-link]:hover:bg-surface-hover [&:any-link]:hover:text-foreground",
        link: "text-accent-link underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
