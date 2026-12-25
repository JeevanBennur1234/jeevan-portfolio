import { checkNavigation } from './navigation.mjs'
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { checkInteractions } from './interactions.mjs'

const server = await preview({ preview: { host: 'localhost', port: 4173, open: false } })
const url = server.resolvedUrls.local[0]
let browser
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } })
  const errors = []
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto(url, { waitUntil: 'networkidle' })
  const titles = await page.locator('.project h3').allTextContents()
  assert.equal(titles.length, 4)
  const modal = page.getByRole('dialog')
  const nodes = page.locator('.destination')
  await nodes.first().waitFor()
  assert.equal(await nodes.count(), 4)
  for (const [i, title] of titles.entries()) {
    await nodes.nth(i).click()
    await page.locator('.packet').waitFor()
    await modal.waitFor()
    assert.equal(await modal.locator('h2').innerText(), title)
    await page.keyboard.press('Escape')
    await modal.waitFor({ state: 'hidden' })
    assert.equal(
      await page.evaluate(() => document.activeElement.classList.contains('destination')),
      true,
    )
  }
  console.log('All four traces, matching case studies, Escape and focus restoration passed')
  const cloud = page.getByRole('button', { name: 'Cloud/DevOps' })
  await cloud.click()
  await page.waitForSelector('.switch button:last-child[aria-pressed=true]')
  const cloudOrder = [titles[0], titles[2], titles[1], titles[3]]
  assert.deepEqual(await page.locator('.project h3').allTextContents(), cloudOrder)
  assert.equal(await page.locator('.skill h3').first().innerText(), 'Operations & testing')
  assert.equal(new URL(page.url()).searchParams.get('role'), 'devops')
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await cloud.getAttribute('aria-pressed'), 'true')
  await page.goto(url, { waitUntil: 'networkidle' })
  assert.equal(await cloud.getAttribute('aria-pressed'), 'true')
  await page.getByRole('button', { name: 'Networking', exact: true }).click()
  await page.waitForSelector('.switch button:first-child[aria-pressed=true]')
  assert.equal(await page.locator('.skill h3').first().innerText(), 'Networking')
  await page.locator('.project button').nth(1).click()
  await modal.waitFor()
  assert.match(page.url(), /#project\/sdn$/)
  await page.goBack()
  await modal.waitFor({ state: 'hidden' })
  await page.goForward()
  await modal.waitFor()
  await modal.getByRole('button', { name: 'Close case study' }).click()
  await modal.waitFor({ state: 'hidden' })
  console.log('Role order, persistence, project cards and browser history passed')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload({ waitUntil: 'networkidle' })
  await nodes.first().focus()
  await page.keyboard.press('Enter')
  await modal.waitFor({ timeout: 500 })
  assert.equal(await page.locator('.packet').count(), 0)
  await page.keyboard.press('Escape')
  await modal.waitFor({ state: 'hidden' })
  for (const width of [1920, 1440, 1171, 1050, 1024, 768, 680, 420, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 860 })
    await page.waitForFunction(
      (w) => document.querySelectorAll(w >= 680 ? '.destination' : '.map-list button').length === 4,
      width,
    )
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
      'Overflow at ' + width,
    )
    assert.equal(await page.locator('.react-flow').count(), width >= 680 ? 1 : 0)
  }
  const mobile = page.locator('.map-list button')
  await mobile.last().click()
  await modal.waitFor()
  assert.equal(await modal.locator('h2').innerText(), titles[3])
  await page.keyboard.press('Escape')
  await modal.waitFor({ state: 'hidden' })
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.locator('nav a[href="#skills"]').click()
  assert.match(page.url(), /#skills$/)
  assert.equal(await page.locator('nav').isVisible(), false)
  const download = page.waitForEvent('download')
  await page.locator('.resume').click()
  const file = await download
  assert.equal(await file.failure(), null)
  assert.match(file.suggestedFilename(), /Resume\.pdf$/)
  assert.deepEqual(errors, [])
  console.log(
    'Reduced motion, keyboard navigation, 11 widths, mobile menu, list and PDF download passed',
  )
  for (const width of [1440, 768, 390]) await checkNavigation(browser, url, width)
  await Promise.all([checkInteractions(browser, url, false), checkInteractions(browser, url, true)])
} finally {
  await browser?.close()
  await server.close()
}
