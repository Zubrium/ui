import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { PNG } from 'pngjs'
import { preview } from 'vite'

const output = 'output/playwright'
await mkdir(output, { recursive: true })
const index = JSON.parse(await readFile('storybook-static/index.json', 'utf8'))
const stories = Object.values(index.entries).filter(entry => entry.type === 'story')
const server = await preview({ configFile: false, build: { outDir: 'storybook-static' }, preview: { host: '127.0.0.1', port: 6189 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
const jobs = []
const failures = []
const full = process.argv.includes('--full')
const reference = process.argv.includes('--reference')
const interactions = {
  'components-contextmenu--default': ['Shift+F10', '[role=menu]'],
  'components-command--command-palette-dialog': ['Enter', '[role=dialog]'],
  'components-colorpicker--popover': ['Enter', '.react-colorful'],
  'components-colorpicker--with-alpha': ['Enter', '.react-colorful'],
  'components-calendar--date-picker-single': ['Enter', '.rdp-day_button'],
  'components-calendar--date-picker-range': ['Enter', '.rdp-day_button'],
  'primitives-forms-slider--default': ['ArrowRight', '[aria-valuenow="66"]'],
  'primitives-forms-radiogroup--default': ['ArrowDown', '[role=radio][aria-checked=true]:focus'],
  'primitives-select--default': ['Space', '[role=listbox]'],
  'primitives-dropdownmenu--default': ['Enter', '[role=menu]'],
  'primitives-overlays-popover--default': ['Space', '[data-slot=popover-content]'],
  'primitives-overlays-alertdialog--default': ['Enter', '[role=alertdialog]'],
  'primitives-dialog--with-select': ['Enter', '[role=dialog]'],
  'primitives-tooltip--default': [null, '[role=tooltip]'],
  'primitives-toast--default': ['Enter', '[data-slot=toast]'],
  'primitives-display-collapsible--default': ['Space', '[data-slot=collapsible-content]'],
  'primitives-tabs--default': ['ArrowRight', '[role=tab]:nth-child(2)[aria-selected=true]'],
  'primitives-forms-switch--default': ['Space', '[role=switch][aria-checked=false]'],
  'primitives-forms-checkbox--default': ['Space', '[role=checkbox][aria-checked=false]:focus'],
  'foundations-themes--studio': ['Space', '[data-ui-scope][data-theme=light] [data-slot=popover-content]'],
}
for (const { id } of stories) {
  if (id.startsWith('components-sheet--')) interactions[id] = ['Enter', '[role=dialog]']
  if (process.env.STORY_FILTER && !new RegExp(process.env.STORY_FILTER).test(id)) continue
  for (const [width, height] of full ? [[375,812], [768,1024], [1440,900]] : [[375,812]]) {
    for (const theme of ['light', 'dark']) {
      for (const palette of full ? ['neutral', 'onix', 'custom'] : ['neutral']) {
        jobs.push({ id, width, height, theme, palette })
      }
    }
  }
}

async function audit(page, name) {
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const results = await page.evaluate(async () => {
    const report = await window.axe.run(document.body, {
      runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] },
    })
    return report.violations.map(rule => [rule.id, rule.nodes[0].target, rule.nodes[0].failureSummary])
  })
  if (results.length) failures.push([name, results])
}

async function check(page, { id, width, height, theme, palette }) {
  const name = [id, width, theme, palette].join('_')
  const path = (state = '') => output + '/' + name + state + '.png'
  const route = 'iframe.html?id=' + id + '&viewMode=story&globals=theme:' + theme + ';palette:' + palette
  await page.setViewportSize({ width, height })
  await page.mouse.move(width - 1, height - 1)
  async function load(base) {
    await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForSelector('#storybook-root > *', { state: 'attached', timeout: 30000 })
    await page.waitForFunction(([t,p]) => document.documentElement.dataset.theme === t &&
      document.documentElement.dataset.palette === p, [theme, palette])
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(id.startsWith('components-navpanel') ? 450 : 120)
  }
  await load(url)
  const shot = await page.screenshot({ path: path(), fullPage: true })
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) failures.push([name, 'horizontal overflow'])
  if (reference && id.startsWith('components-navpanel--') && palette === 'neutral') {
    const published = 'https://zubrium.github.io/ui/'
    try {
      await load(published)
    } catch (error) {
      if (error.name !== 'TimeoutError') throw error
      await load(published)
    }
    const before = PNG.sync.read(await page.screenshot({ path: path('-reference'), fullPage: true }))
    const after = PNG.sync.read(shot)
    if (before.width !== after.width || before.height !== after.height ||
      before.data.some((value, i) => Math.abs(value - after.data[i]) > 1)) failures.push([name, 'NavPanel changed'])
    return
  }
  if (width === 375) await audit(page, name)
  if (id === 'primitives-button--variants') {
    for (const button of await page.getByRole('button').all()) {
      const variant = await button.getAttribute('data-variant')
      await button.hover()
      await page.screenshot({ path: path('-hover-' + variant) })
      await page.mouse.down()
      await page.screenshot({ path: path('-pressed-' + variant) })
      await page.mouse.up()
    }
  }
  if (interactions[id]) {
    const [key, selector] = interactions[id]
    await page.keyboard.press('Tab')
    if (id === 'primitives-forms-radiogroup--default') await page.locator('[role=radio][aria-checked=true]').waitFor()
    if (id === 'foundations-themes--studio') await page.keyboard.press('Tab')
    if (key) await page.keyboard.press(key)
    if (id === 'primitives-tabs--default') await page.keyboard.press('Enter')
    if (id === 'primitives-forms-radiogroup--default') {
      const current = await page.getByRole('radio').nth(2).getAttribute('aria-checked')
      if (current !== 'true') throw new Error('ArrowDown did not select the next option')
    }
    await page.locator(selector).first().waitFor({ state: 'visible' })
    await page.waitForTimeout(100)
    await page.screenshot({ path: path('-keyboard'), fullPage: true })
    if (width === 375) await audit(page, name + '-keyboard')
    await page.keyboard.press('Escape')
  }
}

const total = jobs.length
try {
  await Promise.all(Array.from({ length: 5 }, async () => {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    page.setDefaultTimeout(5000)
    while (jobs.length) {
      const job = jobs.shift()
      try { await check(page, job) }
      catch (error) { failures.push([job, error.message]) }
    }
  }))
} finally {
  await browser.close()
  await server.close()
}
console.log({ total, failures: failures.length })
for (const failure of failures) console.error(JSON.stringify(failure))
if (failures.length) process.exitCode = 1
