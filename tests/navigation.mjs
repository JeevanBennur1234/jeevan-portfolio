import { strict as assert } from 'node:assert'
import { createRequire } from 'node:module'

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
async function checkAccessibility(page, where) {
  const issues = await page.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    })
    return violations.map((rule) => ({
      rule: rule.id,
      nodes: rule.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
    }))
  })
  assert.deepEqual(issues, [], where)
}

export async function checkNavigation(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  page.setDefaultTimeout(15000)
  const mobile = width <= 800
  const menu = page.locator('.menu')
  const dialog = page.getByRole('dialog')
  const actions = async (selector, hash) => {
    await page.locator(selector).click()
    assert.equal(new URL(page.url()).hash, hash)
    await page.waitForFunction((h) => {
      const bounds = document.querySelector(h).getBoundingClientRect()
      return bounds.top < innerHeight && bounds.bottom > 0
    }, hash)
  }
  try {
    await page.goto(url, { waitUntil: 'networkidle' })
    await page
      .locator(width >= 680 ? '.destination' : '.map-list button')
      .first()
      .waitFor()
    await page.addScriptTag({ path: axePath })
    await checkAccessibility(page, 'Homepage at ' + width)
    await page.keyboard.press('Tab')
    assert.ok(await page.locator('.skip').evaluate((el) => el === document.activeElement))
    await page.keyboard.press('Enter')
    await page.waitForURL('**#projects')
    await actions('.brand', '#home')
    await actions('.actions a[href="#projects"]', '#projects')
    await actions('.actions a[href="#contact"]', '#contact')
    await actions('footer a[href="#home"]', '#home')
    if (mobile) {
      await menu.click()
      await page.keyboard.press('Escape')
      assert.equal(await menu.getAttribute('aria-expanded'), 'false')
    }
    for (const name of ['projects', 'skills', 'terminal', 'about', 'contact', 'home']) {
      if (mobile) await menu.click()
      await actions('nav a[href="#' + name + '"]', '#' + name)
      assert.equal(await menu.getAttribute('aria-expanded'), 'false')
    }
    if (!mobile) await actions('#skills a', '#projects')
    const pdf = page.waitForEvent('download')
    await page.locator('#contact [download]').click()
    assert.equal((await pdf).suggestedFilename(), 'Jeevan-Bennur-Resume.pdf')
    assert.equal(
      await page.locator('#contact a[target]').getAttribute('href'),
      'https://github.com/JeevanBennur1234',
    )
    for (const [i, id] of ['netops', 'sdn', 'secure', 'vxlan'].entries()) {
      const card = page.locator('.project button').nth(i)
      await card.click()
      await dialog.waitFor()
      assert.equal(new URL(page.url()).hash, '#project/' + id)
      assert.equal(await dialog.locator('h2').innerText(), await card.innerText())
      if (id === 'sdn') await dialog.getByRole('button', { name: 'Break It' }).click()
      await checkAccessibility(page, id + ' at ' + width)
      if (i === 0) await page.mouse.click(4, 4)
      else await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
    }
    await page.goto(url + '?role=devops#project/secure', { waitUntil: 'networkidle' })
    await dialog.waitFor()
    assert.match(await dialog.locator('h2').innerText(), /Secure/)
    await page.keyboard.press('Escape')
    await page.waitForURL('**#projects')
    assert.equal(
      await page.locator('.switch button:last-child').getAttribute('aria-pressed'),
      'true',
    )
    assert.deepEqual(errors, [])
    console.log(
      'Navigation, contact download, direct links, axe checks and console passed at ' +
        width +
        ' px',
    )
  } catch (error) {
    if (errors.length) console.error(errors)
    throw error
  } finally {
    await page.close()
  }
}
