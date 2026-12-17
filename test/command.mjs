import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({
  configFile: false, build: { outDir: 'storybook-static' },
  preview: { host: '127.0.0.1', port: 6206, strictPort: true },
})
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  for (const theme of ['light', 'dark']) {
    for (const width of [320, 900]) {
      await page.setViewportSize({ width, height: 700 })
      for (const [story, button, steps] of [
        ['command-palette-dialog', 'Открыть палитру', 2],
        ['ungrouped-dialog', 'Открыть список', 11],
      ]) {
        await page.goto(server.resolvedUrls.local[0] +
          'iframe.html?viewMode=story&id=components-command--' + story + '&globals=theme:' + theme)
        await page.getByRole('button', { name: button }).click()
        const input = page.getByRole('combobox')
        await input.waitFor()
        for (let i = 0; i < steps; i++) await input.press('ArrowDown')
        const selected = page.locator('[data-slot="command-item"][aria-selected="true"]')
        await selected.waitFor()
        const result = await selected.evaluate(el => {
          const row = el.getBoundingClientRect()
          const panel = el.closest('[data-slot="dialog-content"]').getBoundingClientRect()
          return { left: row.left - panel.left, right: panel.right - row.right,
            bottom: panel.bottom - row.bottom, shadow: getComputedStyle(el).boxShadow }
        })
        assert.ok(result.left >= 12 && result.right >= 12 && result.bottom >= 12, JSON.stringify(result))
        assert.notEqual(result.shadow, 'none')
        assert.equal(await input.evaluate(el => getComputedStyle(el).outlineStyle), 'none')
      }
    }
  }
  console.log('Command selection spacing and focus checks passed.')
} finally {
  await browser?.close()
  await server.close()
}
