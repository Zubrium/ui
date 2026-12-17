import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({
  configFile: false, build: { outDir: 'storybook-static' },
  preview: { host: '127.0.0.1', port: 6207, strictPort: true },
})
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 900, height: 700 }, reducedMotion: 'reduce' })
  for (const theme of ['light', 'dark']) {
    for (const mode of ['context', 'default']) {
      await page.goto(server.resolvedUrls.local[0] +
        'iframe.html?viewMode=story&id=components-menu--' + mode + '&globals=theme:' + theme)
      if (mode === 'context') {
        await page.getByText('Правый клик или Shift + F10').click({ button: 'right' })
      } else {
        await page.getByRole('button', { name: 'Открыть меню' }).click()
      }
      const checked = page.getByRole('menuitemcheckbox', { checked: true })
      await checked.first().waitFor()
      assert.equal(await checked.count(), 2)
      const first = await checked.nth(0).boundingBox(), second = await checked.nth(1).boundingBox()
      assert.ok(second.y - (first.y + first.height) >= 4, 'Checked rows must have a visible gap')
      for (const row of await checked.all()) {
        assert.notEqual(await row.evaluate(el => getComputedStyle(el).boxShadow), 'none')
      }
      assert.equal(await page.getByRole('menuitemradio', { checked: true }).count(), 1)
      await checked.first().focus()
      await page.keyboard.press('Space')
    }
  }
  console.log('Menu checked-row spacing and selection checks passed.')
} finally {
  await browser?.close()
  await server.close()
}
