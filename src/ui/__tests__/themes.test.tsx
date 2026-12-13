import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  Button, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger,
  ThemeScope, primaryTokens,
} from '@/index'
import { defaults, exportStudio, studioTokens } from '@/styles/studio'
import { layoutsEqual, readStoredLayout } from '../layouts/panels'

const primary = { fill: 'navy', text: 'midnightblue', foreground: 'white', hover: 'indigo' }

describe('theme boundaries', () => {
  it('keeps independent primary colors on siblings', () => {
    render(<>
      <Button style={primaryTokens(primary)}>One</Button>
      <Button style={primaryTokens({ ...primary, fill: 'teal' })}>Two</Button>
    </>)
    expect(screen.getByText('One').style.getPropertyValue('--color-accent')).toBe('navy')
    expect(screen.getByText('Two').style.getPropertyValue('--color-accent')).toBe('teal')
    expect(screen.getByText('Two').style.getPropertyValue('--color-accent-hover')).toBe('indigo')
  })

  it('carries nested overrides through detached dialog portals', async () => {
    const { container } = render(
      <ThemeScope mode="dark" density="spacious" palette="studio" material="tinted" accent="blue" primary={primary}>
        <ThemeScope accent="green" tokens={{ '--radius-control': '12px' }}>
          <Dialog>
            <DialogTrigger>Open</DialogTrigger>
            <DialogContent>
              <DialogTitle>Design</DialogTitle>
              <DialogDescription>Settings</DialogDescription>
            </DialogContent>
          </Dialog>
        </ThemeScope>
      </ThemeScope>,
    )
    fireEvent.click(screen.getByText('Open'))
    const popup = await screen.findByRole('dialog')
    expect(container.contains(popup)).toBe(false)
    const scope = popup.closest<HTMLElement>('[data-ui-scope]')
    expect(scope).toHaveAttribute('data-theme', 'dark')
    expect(scope).toHaveAttribute('data-density', 'spacious')
    expect(scope).toHaveAttribute('data-palette', 'studio')
    expect(scope).toHaveAttribute('data-material', 'tinted')
    expect(scope).toHaveAttribute('data-accent', 'green')
    expect(scope?.style.getPropertyValue('--radius-control')).toBe('12px')
    expect(scope?.style.getPropertyValue('--color-accent')).toBe('navy')
  })
})

describe('resizable panel storage', () => {
  it('considers the identities of zero-width panels', () => {
    expect(layoutsEqual({ a: 0, b: 100 }, { c: 0, b: 100 })).toBe(false)
  })

  it('ignores malformed percentages', () => {
    const key = 'onix-layout:invalid'
    localStorage.setItem(key, JSON.stringify({ a: -1, b: 101 }))
    expect(readStoredLayout('invalid')).toBeUndefined()
    localStorage.removeItem(key)
  })
})

describe('Material Studio', () => {
  it('exports the same light and motion parameters as the live preview', () => {
    const settings = { ...defaults, shine: 0, speed: 200, angle: 150 }
    const css = exportStudio(settings)
    for (const [name, value] of Object.entries(studioTokens(settings))) {
      expect(css).toContain(`${name}: ${value};`)
    }
    expect(css).toContain('--motion-rate: 0.5;')
    expect(css).toContain('--glint-strength: 0;')
    expect(css).toContain('--light-angle: 150deg;')
    expect(css).toContain('.alternate {')
    expect(css).toContain(defaults.alternate)
  })

  it('selects readable foreground colors for dark and light pigments', () => {
    expect(studioTokens({ ...defaults, primary: defaults.primary })['--color-on-accent']).toBe('white')
    // eslint-disable-next-line onix-ui/no-hardcoded-colors -- test the brightest possible input
    expect(studioTokens({ ...defaults, primary: '#ffffff' })['--color-on-accent']).toBe('black')
  })
})
