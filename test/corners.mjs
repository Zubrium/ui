import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({
  configFile: false, build: { outDir: 'storybook-static' },
  preview: { host: '127.0.0.1', port: 6204, strictPort: true },
})
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1024, height: 768 } })
  const supported = await page.evaluate(() => CSS.supports('corner-shape', 'superellipse(1.5)'))
  const shape = (element) => getComputedStyle(element).getPropertyValue('corner-shape')
  const radius = (element) => parseFloat(getComputedStyle(element).borderTopLeftRadius)
  for (const theme of ['light', 'dark']) {
    const story = (id) => server.resolvedUrls.local[0] + 'iframe.html?viewMode=story&id=' + id + '&globals=theme:' + theme
    await page.goto(story('primitives-corners--scale'))
    const surfaces = page.locator('#storybook-root .ui-card-surface')
    await surfaces.first().waitFor()
    assert.deepEqual(await surfaces.evaluateAll((elements) => elements.slice(0, 6).map((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius))), [4, 8, 12, 16, 24, 32])
    const nested = page.locator('#storybook-root .ui-inset-corners').first()
    assert.equal(await nested.evaluate(radius), 16)
    if (supported) {
      assert.match(await surfaces.first().evaluate(shape), /superellipse\(1\.5\)/)
      assert.match(await surfaces.last().evaluate(shape), /superellipse\(1\)|round/)
    }
    assert.match(await surfaces.first().evaluate((el) => getComputedStyle(el).boxShadow), /inset/)

    await page.goto(story('components-navigation--floating'))
    const panel = page.locator('[data-slot="sidebar-inner"]')
    const selected = page.locator('[data-slot="sidebar-menu-button"][data-active="true"]')
    await selected.waitFor()
    assert.equal(await panel.evaluate(radius), 24)
    assert.equal(await selected.evaluate(radius), 12)
    assert.equal(await panel.evaluate((el) => getComputedStyle(el).overflow), 'clip')
    const inset = await selected.evaluate((el) => el.getBoundingClientRect().left - el.closest('[data-slot="sidebar-inner"]').getBoundingClientRect().left)
    assert.equal(inset, 12)
  }
  console.log('Corner geometry and floating sidebar checks passed.')
} finally {
  await browser?.close()
  await server.close()
}
