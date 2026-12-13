import { Field as FieldPrimitive } from '@base-ui/react/field'
import { withStateClassName } from '@/lib/utils'

function Field({ className, ...props }: FieldPrimitive.Root.Props) {
  return <FieldPrimitive.Root data-slot="field" className={withStateClassName('grid gap-2', className)} {...props} />
}

function FieldLabel({ className, ...props }: FieldPrimitive.Label.Props) {
  return <FieldPrimitive.Label data-slot="field-label" className={withStateClassName('text-sm font-medium data-disabled:opacity-50', className)} {...props} />
}

function FieldControl({ className, ...props }: FieldPrimitive.Control.Props) {
  return <FieldPrimitive.Control data-slot="field-control" className={withStateClassName("ui-entry h-(--control-md)", className)} {...props} />
}

function FieldDescription({ className, ...props }: FieldPrimitive.Description.Props) {
  return <FieldPrimitive.Description data-slot="field-description" className={withStateClassName('text-sm text-muted-foreground', className)} {...props} />
}

function FieldError({ className, ...props }: FieldPrimitive.Error.Props) {
  return <FieldPrimitive.Error data-slot="field-error" className={withStateClassName('text-sm text-destructive', className)} {...props} />
}

export { Field, FieldLabel, FieldControl, FieldDescription, FieldError }
