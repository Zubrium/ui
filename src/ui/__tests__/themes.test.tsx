import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  Button, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger,
  ThemeScope, primaryTokens,
} from '@/index'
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
      <ThemeScope mode="dark" palette="studio" primary={primary}>
        <ThemeScope tokens={{ '--radius-control': '12px' }}>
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
    expect(scope).toHaveAttribute('data-palette', 'studio')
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
