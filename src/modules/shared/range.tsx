import type { ComponentProps, CSSProperties } from 'react'

type RangeProps = Omit<ComponentProps<'input'>, 'type' | 'value'> & { value: number }

/** Keep native stepping, keyboard navigation and touch seeking. */
export function Range({ min = 0, max = 100, value, style, ...input }: RangeProps) {
  const extent = Number(max) - Number(min)
  const fraction = extent > 0 ? Math.min(1, Math.max(0, (value - Number(min)) / extent)) : 0
  return (
    <input
      {...input}
      type="range"
      min={min}
      max={max}
      value={value}
      style={{ ...style, '--range-value': fraction } as CSSProperties}
    />
  )
}
