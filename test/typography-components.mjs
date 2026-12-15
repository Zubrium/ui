import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({
  configFile: false, build: { outDir: 'storybook-static' },
  preview: { host: '127.0.0.1', port: 6203, strictPort: true },
})
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  for (const theme of ['light', 'dark']) {
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(server.resolvedUrls.local[0] +
        'iframe.html?viewMode=story&id=primitives-typography--composition&globals=theme:' + theme)
      const heading = page.getByRole('heading', { level: 1 })
      await heading.waitFor()
      assert.equal(await heading.count(), 1)
      assert.equal(await heading.locator('br').count(), 1)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      const section = page.locator('.ui-section')
      const dimensions = await section.evaluate((el) => ({
        height: el.getBoundingClientRect().height,
        offset: parseFloat(getComputedStyle(el).getPropertyValue('--viewport-header-offset')),
      }))
      assert.ok(dimensions.offset > 0 && dimensions.height >= 900 - dimensions.offset - 1)
      const art = page.locator('[inert][aria-hidden="true"]')
      assert.equal(await art.evaluate((el) => getComputedStyle(el).overflow), 'clip')
      const action = page.getByRole('link', { name: 'Открыть материалы' })
      await action.focus()
      assert.ok(await action.evaluate((el) => document.activeElement === el))
      await action.click({ trial: true })
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'text zoom overflow')
    }
  }
  await page.setViewportSize({ width: 375, height: 450 })
  assert.equal(await page.locator('.ui-section').evaluate((el) => getComputedStyle(el).minBlockSize), '0px')
  console.log('Typography and composable section browser checks passed.')
} finally {
  await browser?.close()
  await server.close()
}
