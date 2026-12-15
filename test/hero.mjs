import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({
  configFile: false, build: { outDir: 'storybook-static' },
  preview: { host: '127.0.0.1', port: 6201, strictPort: true },
})
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const base = server.resolvedUrls.local[0] + 'iframe.html?viewMode=story&id=layouts-hero--'
  for (const theme of ['light', 'dark']) {
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const story of ['split', 'background', 'mobile-composition']) {
        await page.goto(base + story + '&globals=theme:' + theme)
        const hero = page.locator('.ui-hero')
        await hero.waitFor()
        assert.equal(await hero.getByRole('heading', { level: 1 }).count(), 1)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${story} overflow at ${width}`)
        assert.equal(await hero.locator('animateTransform').count(), 0)
        const art = hero.locator('.ui-hero-art')
        const copy = hero.locator('.ui-hero-copy')
        const artBox = await art.boundingBox()
        const copyBox = await copy.boundingBox()
        assert.ok(artBox && copyBox)
        const stacked = await hero.evaluate((el) => getComputedStyle(el.querySelector('.ui-hero-stage')).gridTemplateAreas.includes('"art"'))
        if (width <= 768 || story === 'mobile-composition') {
          assert.ok(stacked, `${story} should stack at ${width}`)
          assert.ok(artBox.y + artBox.height <= copyBox.y + 1, 'illustration precedes copy')
        } else {
          assert.equal(stacked, false)
          if (story === 'split') assert.ok(artBox.x >= copyBox.x + copyBox.width - 1)
        }
        assert.equal(await art.evaluate((el) => getComputedStyle(el).pointerEvents), 'none')
        const action = hero.getByRole('link', { name: 'Начать работу' })
        await action.focus()
        assert.ok(await action.evaluate((el) => document.activeElement === el))
        await action.click({ trial: true })
      }
    }
  }
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(base + 'right-to-left')
    const hero = page.locator('.ui-hero')
    await hero.waitFor()
    const art = await hero.locator('.ui-hero-art').boundingBox()
    const copy = await hero.locator('.ui-hero-copy').boundingBox()
    assert.ok(art && copy)
    if (width === 375) assert.ok(copy.y + copy.height <= art.y + 1, 'content first')
    else assert.ok(art.x >= copy.x + copy.width - 1, 'RTL start is on the right')
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(base + 'background')
  await page.locator('.ui-hero animateTransform').waitFor({ state: 'attached' })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('.ui-hero animateTransform').waitFor({ state: 'detached' })
  await page.setViewportSize({ width: 320, height: 500 })
  await page.goto(base + 'mobile-composition')
  await page.locator('.ui-hero').waitFor()
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'zoom overflow')
  await page.getByRole('link', { name: 'Начать работу' }).click({ trial: true })
  console.log('Hero browser checks passed for all themes, widths, stories and text zoom.')
} finally {
  await browser?.close()
  await server.close()
}
