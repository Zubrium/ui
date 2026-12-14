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
  state = 'default',
) {
  const fg = rgb(foreground),
    bg = rgb(background)
  const diagnose = (ratio: number | null) => {
    if (import.meta.env?.DEV && mode !== 'manual')
      console.warn('Проверьте контраст', { role, state, ratio, minimum })
  }
  if (!fg || !bg || (bg.alpha ?? 1) < 1) {
    diagnose(null)
    return { color: foreground, ratio: null, manual: true }
  }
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
  if (mode === 'auto' && ratio < minimum) {
    const l = oklch(fg).l
    const sorted = tonalScale(foreground)
      .map((color) => ({ color, ratio: wcagContrast(color, bg), distance: Math.abs(oklch(color)!.l - l) }))
      .filter((c) => c.ratio >= minimum)
      .sort((a, b) => a.distance - b.distance || b.ratio - a.ratio)
    if (sorted.length) return { ...sorted[0], manual: false }
  }
  if (ratio < minimum) diagnose(ratio)
  return { color: foreground, ratio, manual: ratio < minimum }
}

export type ColorRole = 'background' | 'text' | 'icon' | 'error' | 'focus' | 'selection'
export type ColorRoles = Partial<Record<ColorRole, string>>
export type ColorLayer = ColorRoles & { states?: Record<string, ColorRoles> }
export function resolveColors(
  layers: readonly ColorLayer[],
  state = 'default',
  mode: 'manual' | 'warn' | 'auto' = 'warn',
) {
  const values: ColorRoles = {}
  for (const { states, ...roles } of layers) Object.assign(values, roles, states?.[state])
  const diagnostics: Partial<Record<ColorRole, ReturnType<typeof contrast>>> = {}
  for (const role of ['text', 'icon', 'error', 'focus', 'selection'] as const) {
    const color = values[role]
    if (!color) continue
    const policy = mode === 'auto' && role !== 'text' && role !== 'icon' ? 'warn' : mode
    const check = contrast(
      color,
      values.background ?? '',
      policy,
      role === 'text' || role === 'error' ? 4.5 : 3,
      role,
      state,
    )
    diagnostics[role] = check
    values[role] = check.color
  }
  return { values, diagnostics }
}
