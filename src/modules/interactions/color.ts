import { oklch, clampChroma, formatHex, wcagContrast, rgb } from 'culori'
export function tonalScale(color: string) {
  const base = oklch(color)
  if (!base) throw new TypeError('Invalid color')
  return Array.from({ length: 11 }, (_, i) =>
    formatHex(clampChroma({ ...base, alpha: 1, l: i / 10 }, 'oklch')),
  )
}
export function contrast(
  foreground: string,
  background: string,
  mode: 'manual' | 'warn' | 'auto' = 'warn',
  minimum = 4.5,
  role = 'text',
) {
  const fg = rgb(foreground),
    bg = rgb(background)
  if (!fg || !bg || (bg.alpha ?? 1) < 1) return { color: foreground, ratio: null, manual: true }
  const a = fg.alpha ?? 1
  const ratio = wcagContrast(
    {
      ...fg,
      r: a * fg.r + (1 - a) * bg.r,
      g: a * fg.g + (1 - a) * bg.g,
      b: a * fg.b + (1 - a) * bg.b,
      alpha: 1,
    },
    bg,
  )
  if (mode === 'warn' && ratio < minimum) console.warn(role, ratio, minimum)
  if (mode === 'auto' && ratio < minimum) {
    const l = oklch(fg).l
    const sorted = tonalScale(foreground)
      .map((color) => ({ color, ratio: wcagContrast(color, bg), distance: Math.abs(oklch(color)!.l - l) }))
      .filter((c) => c.ratio >= minimum)
      .sort((a, b) => a.distance - b.distance || b.ratio - a.ratio)
    if (sorted.length) return { ...sorted[0], manual: false }
  }
  return { color: foreground, ratio, manual: ratio < minimum }
}
