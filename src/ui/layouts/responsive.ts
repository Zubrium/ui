import type { CSSProperties } from 'react'
import { useCallback, useSyncExternalStore } from 'react'
import { BREAKPOINTS } from '@/styles/breakpoints'

export type Breakpoint = keyof typeof BREAKPOINTS
export type Responsive<T> = T | ({ base: T } & Partial<Record<Breakpoint, T>>)
export const BREAKPOINT_KEYS = Object.keys(BREAKPOINTS) as Breakpoint[]

export function isResponsive<T>(value: Responsive<T>): value is { base: T } & Partial<Record<Breakpoint, T>> {
  return typeof value === 'object' && value !== null && 'base' in value
}

/** Emit every boundary so omitted values inherit the previous breakpoint. */
export function responsiveStyle<T>(name: string, value: Responsive<T>, format: (value: T) => string): CSSProperties {
  const values = isResponsive(value) ? value : { base: value }
  let current = values.base
  const style: Record<string, string> = { [`--layout-${name}-base`]: format(current) }
  for (const key of BREAKPOINT_KEYS) {
    current = values[key] ?? current
    style[`--layout-${name}-${key}`] = format(current)
  }
  return style as CSSProperties
}

/** Resizable panels need the current breakpoint to decide whether handles exist. */
export function useResponsiveValue<T>(value: Responsive<T>, enabled: boolean): T {
  const values = isResponsive(value) ? value : undefined
  const subscribe = useCallback((notify: () => void) => {
    if (!enabled || !values || typeof window === 'undefined' || !window.matchMedia) return () => {}
    const queries = BREAKPOINT_KEYS.map((key) => window.matchMedia(`(min-width: ${BREAKPOINTS[key]})`))
    queries.forEach((query) => query.addEventListener('change', notify))
    return () => queries.forEach((query) => query.removeEventListener('change', notify))
  }, [enabled, values])
  const snapshot = () => {
    if (!values) return value as T
    let current = values.base
    if (enabled && typeof window !== 'undefined' && window.matchMedia) {
      for (const key of BREAKPOINT_KEYS) {
        if (window.matchMedia(`(min-width: ${BREAKPOINTS[key]})`).matches) current = values[key] ?? current
      }
    }
    return current
  }
  return useSyncExternalStore(subscribe, snapshot, () => values ? values.base : value as T)
}
