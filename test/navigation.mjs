import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({
  configFile: false, build: { outDir: 'storybook-static' },
  preview: { host: '127.0.0.1', port: 6205, strictPort: true },
})
let browser
try {
  browser = await chromium.launch()
  const url = id => server.resolvedUrls.local[0] + 'iframe.html?viewMode=story&id=' + id
  const page = await browser.newPage({ viewport: { width: 720, height: 700 }, reducedMotion: 'reduce' })
  await page.goto(url('components-navigation-tabs--swipe'))
  const tabs = page.getByRole('tab')
  await tabs.first().waitFor()
  const first = await tabs.nth(0).boundingBox(), second = await tabs.nth(1).boundingBox()
  await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2)
  await page.mouse.down()
  await page.mouse.move(second.x + second.width / 2, second.y + second.height / 2, { steps: 12 })
  assert.equal(await page.locator('[data-slot="tabs-list"][data-dragging]').count(), 1)
  await page.mouse.up()
  assert.equal(await page.getByRole('tab', { selected: true }).innerText(), 'Активность')
  await page.getByRole('tab', { selected: true }).focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  assert.equal(await page.getByRole('tab', { selected: true }).innerText(), 'Настройки')
  assert.equal(await tabs.nth(3).isDisabled(), true)

  await page.goto(url('components-navigation--mobile-stacked-last-selected'))
  const active = page.locator('[aria-current="page"]')
  await active.waitFor()
  const geometry = await active.evaluate(el => {
    const row = el.getBoundingClientRect(), panel = el.parentElement.getBoundingClientRect()
    return { left: row.left - panel.left, bottom: panel.bottom - row.bottom,
      radius: parseFloat(getComputedStyle(el).borderTopLeftRadius),
      clip: getComputedStyle(el.parentElement).backgroundClip, shadow: getComputedStyle(el).boxShadow }
  })
  assert.ok(geometry.left >= 12 && geometry.bottom >= 12)
  assert.ok(geometry.radius > 4)
  assert.equal(geometry.clip, 'padding-box')
  assert.notEqual(geometry.shadow, 'none')
  const toggleGap = await page.getByRole('button', { name: 'Закрыть меню' }).evaluate(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'))
    return panel.getBoundingClientRect().top - button.getBoundingClientRect().bottom
  })
  assert.ok(toggleGap >= 16, 'Menu toggle needs space above the panel')

  await page.goto(url('foundations-icons--material-symbols'))
  const icon = page.locator('#storybook-root svg').first()
  await icon.waitFor()
  assert.equal(await icon.getAttribute('aria-hidden'), 'true')
  const filled = await icon.locator('path').first().getAttribute('d')
  await page.getByRole('button', { name: 'Контур' }).click()
  assert.notEqual(await icon.locator('path').first().getAttribute('d'), filled)

  const touch = await browser.newContext({ viewport: { width: 720, height: 700 }, hasTouch: true, isMobile: true })
  const mobile = await touch.newPage()
  await mobile.goto(url('components-navigation-tabs--swipe'))
  const panel = mobile.getByRole('tabpanel')
  await panel.waitFor()
  const rect = await panel.boundingBox()
  const cdp = await touch.newCDPSession(mobile)
  const x = rect.x + rect.width * .7, y = rect.y + rect.height / 2
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (let i = 1; i <= 10; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - i * 12, y }] })
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await mobile.getByRole('tab', { name: 'Активность', selected: true }).waitFor()
  await touch.close()
  console.log('Navigation geometry, icon variants, drag and touch swipe checks passed.')
} finally {
  await browser?.close()
  await server.close()
}
