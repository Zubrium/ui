import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({
  configFile: false, build: { outDir: 'storybook-static' },
  preview: { host: '127.0.0.1', port: 6200, strictPort: true },
})
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(8000)
  const base = server.resolvedUrls.local[0] + 'iframe.html?viewMode=story&id=layouts-layers--'
  const columns = (locator) => locator.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length)
  const z = (locator) => locator.evaluate((element) => Number(getComputedStyle(element).zIndex))
  for (const theme of ['light', 'dark']) {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      const open = async (story) => {
        await page.goto(base + story + '&globals=theme:' + theme)
        await page.locator('#storybook-root > *').first().waitFor()
      }
      await open('responsive-page')
      assert.equal(await columns(page.getByTestId('grid')), width < 640 ? 1 : 3)
      assert.equal(await columns(page.getByTestId('split')), width <= 768 ? 1 : 2)
      if (width > 768) {
        const panels = page.getByTestId('split').locator(':scope > *')
        const first = await panels.nth(0).boundingBox()
        const second = await panels.nth(1).boundingBox()
        assert.ok(first && second && Math.abs(first.width / second.width - 2) < 0.05)
      }
      assert.equal(await page.getByTestId('stack').evaluate((el) => getComputedStyle(el).flexDirection), 'column')
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await open('narrow-intro')
      assert.equal(await page.getByTestId('intro').evaluate((el) => getComputedStyle(el).flexDirection), 'column')
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await open('right-to-left')
      const start = await page.getByText('Начало', { exact: true }).boundingBox()
      const end = await page.getByText('Конец', { exact: true }).boundingBox()
      assert.ok(start && end && start.x > end.x)
      await open('overlays')
      const nav = page.getByRole('navigation', { name: 'Навигация' })
      const cookie = page.getByRole('complementary', { name: 'Уведомление о cookie' })
      const cookieLayer = await z(cookie)
      assert.ok(cookieLayer > await z(nav))
      const trigger = page.getByRole('button', { name: 'Настройки', exact: true })
      await trigger.click()
      const dialog = page.getByRole('dialog', { name: 'Настройки' })
      await dialog.waitFor()
      assert.ok(await z(dialog) > cookieLayer)
      await page.waitForFunction(() => document.querySelector('[data-slot="dialog-content"]')?.contains(document.activeElement))
      const backdrop = page.locator('[data-slot="dialog-overlay"]')
      assert.equal(await z(backdrop), await z(dialog))
      await dialog.getByRole('button', { name: 'Открыть подсказку' }).click()
      const popup = page.getByText('Содержимое поверх диалога')
      await popup.waitFor()
      assert.ok(await z(page.locator('.ui-layer-popover').last()) > await z(dialog))
      assert.ok(await popup.evaluate((el) => {
        const rect = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
      }))
      await page.keyboard.press('Escape')
      await popup.waitFor({ state: 'hidden' })
      await dialog.waitFor()
      await dialog.getByRole('button', { name: 'Показать уведомление' }).click()
      const toast = page.getByText('Сохранено', { exact: true })
      await toast.waitFor()
      assert.ok(await z(page.locator('.ui-layer-toast')) > await z(dialog))
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      assert.ok(await trigger.evaluate((el) => el === document.activeElement))
      console.log('Passed', theme, width)
    }
  }
} finally {
  await browser?.close()
  await server.close()
}
