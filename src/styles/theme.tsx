'use client'

import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'

export type ThemeTokens = { [key: `--${string}`]: string | number }
export type Primary = { fill: string; foreground: string; text: string; hover?: string; active?: string }

export function primaryTokens({ fill, foreground, text, hover, active }: Primary): ThemeTokens & CSSProperties {
  return {
    '--color-accent': fill,
    '--color-on-accent': foreground,
    '--color-accent-text': text,
    '--color-accent-hover': hover ?? 'color-mix(in srgb, var(--color-accent), var(--color-accent-text) 20%)',
    '--color-accent-active': active ?? 'color-mix(in srgb, var(--color-accent), var(--color-accent-text) 40%)',
    '--color-accent-soft': 'color-mix(in srgb, var(--color-accent) 52%, var(--surface-raised))',
    '--surface-accent': 'color-mix(in srgb, var(--color-accent) 9%, var(--surface-raised))',
    '--surface-accent-hover': 'color-mix(in srgb, var(--color-accent) 16%, var(--surface-raised))',
  }
}

export const materialAccents = ['auto', 'graphite', 'blue', 'green', 'berry', 'amber'] as const
export type MaterialAccent = typeof materialAccents[number]
export type Density = 'compact' | 'comfortable' | 'spacious'
export type Material = 'soft' | 'tinted'

type Scope = {
  'data-density'?: Density
  'data-material'?: Material
  'data-accent'?: MaterialAccent
  'data-theme'?: 'light' | 'dark'
  'data-palette'?: string
  'data-ui-scope'?: string
  style?: ThemeTokens & CSSProperties
}

const ThemeContext = createContext<Scope>({})

/** Apply the same boundary to detached Base UI portal roots. */
export function usePortalTheme() {
  return useContext(ThemeContext)
}

export interface ThemeScopeProps {
  density?: Density
  material?: Material
  accent?: MaterialAccent
  mode?: Scope['data-theme']
  palette?: string
  primary?: Primary
  tokens?: ThemeTokens
  children: ReactNode
}

export function ThemeScope({ density, material, accent, mode, palette, primary, tokens, children }: ThemeScopeProps) {
  const parent = usePortalTheme()
  const scope: Scope = {
    'data-ui-scope': '',
    'data-density': density ?? parent['data-density'],
    'data-material': material ?? parent['data-material'],
    'data-accent': accent ?? parent['data-accent'],
    'data-theme': mode ?? parent['data-theme'],
    'data-palette': palette ?? parent['data-palette'],
    style: { ...parent.style, ...(primary && primaryTokens(primary)), ...tokens },
  }
  return (
    <ThemeContext.Provider value={scope}>
      <div {...scope} style={{ ...scope.style, display: 'contents' }}>{children}</div>
    </ThemeContext.Provider>
  )
}
