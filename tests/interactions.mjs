import { strict as assert } from 'node:assert'

const repositories = {
  netops: 'Agentic-ai-netops-guardrail',
  secure: '-Client-Server-Communication',
  sdn: 'Decentralized-SDN-Controller-Integrity-Monitoring',
}
const account = 'https://github.com/JeevanBennur1234'

export async function checkInteractions(browser, url, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 320, height: 680 } : { width: 1366, height: 820 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const activate = (loc) => (mobile ? loc.tap() : loc.click())
  const button = (root, name) => root.getByRole('button', { name, exact: true })
  const input = page.getByRole('textbox', { name: 'Terminal command' })
  const output = page.getByRole('log')
  const shortcut = (name) => activate(button(page.locator('.shortcuts'), name))
  const modal = page.getByRole('dialog')
  const close = async () => {
    await activate(button(modal, 'Close case study'))
    await modal.waitFor({ state: 'hidden' })
  }
  async function enter(command) {
    await input.fill(command)
    await input.press('Enter')
  }
  try {
    await page.goto(url + '?role=devops', { waitUntil: 'networkidle' })
    if (mobile) await activate(button(page, 'Open menu'))
    await activate(page.locator('nav a[href="#terminal"]'))
    await input.waitFor()
    assert.match(page.url(), /#terminal$/)
    await shortcut('help')
    for (const cmd of ['whoami', 'projects', 'contact', 'trace', 'skills', 'clear'])
      assert.ok((await output.innerText()).includes(cmd))
    await input.fill('  WHOAMI ')
    await activate(button(page, 'Run command'))
    assert.match(await output.innerText(), /Jeevan Bennur.*2027/)
    await shortcut('skills')
    assert.match(await output.innerText(), /skills\s+Operations & testing/)
    await enter('projects')
    assert.match(await output.textContent(), /netops.*secure.*sdn.*vxlan/s)
    await shortcut('contact')
    assert.equal(await output.locator('a').getAttribute('href'), account)
    await shortcut('clear')
    assert.equal(await output.locator('.entry').count(), 0)

    const requests = []
    page.on('request', (req) => requests.push(req.url()))
    for (const unknown of ['whoami && whoami', '<b>echo</b>', 'trace xyz', 'trace sdn extra']) {
      await enter(unknown)
      assert.match(await output.locator('.entry').last().innerText(), /Unknown/)
      assert.equal(await modal.count(), 0)
    }
    assert.equal(await output.locator('b').count(), 0)
    assert.deepEqual(requests, [])
    await enter('clear')
    await shortcut('trace')
    assert.deepEqual(await output.locator('.trace-options button').allTextContents(), [
      'netops',
      'secure',
      'sdn',
      'vxlan',
    ])
    await activate(button(output, 'sdn'))

    for (const id of ['sdn', 'netops', 'secure', 'vxlan']) {
      if (id !== 'sdn') await enter('trace ' + id)
      await modal.waitFor()
      assert.equal(new URL(page.url()).hash, '#project/' + id)
      assert.equal(await modal.locator('.architecture').count(), 1)
      assert.equal(await modal.locator('.outcome').count(), 1)
      assert.ok(
        await modal.evaluate((el) => el.scrollWidth <= el.clientWidth),
        'Dialog overflow ' + id,
      )
      if (id === 'vxlan') {
        assert.equal(await modal.locator('.repo-link').count(), 0)
        assert.match(await modal.innerText(), /VNI 100/)
        assert.match(await modal.innerText(), /Connectivity checks/i)
      } else {
        assert.equal(
          await modal.locator('.repo-link').getAttribute('href'),
          account + '/' + repositories[id],
        )
        assert.match(await modal.innerText(), /Debugging/)
      }
      if (id === 'sdn') {
        const panel = modal.locator('.integrity')
        const status = panel.getByRole('status')
        const trigger = button(panel, 'Break It'),
          reset = button(panel, 'Reset')
        assert.match(await panel.innerText(), /simulation/i)
        assert.equal(await panel.getByText('Healthy', { exact: false }).count(), 3)
        assert.match(await status.innerText(), /Verification passed/)
        await activate(trigger)
        const alert = panel.getByRole('alert')
        assert.match(await alert.innerText(), /HASH_MISMATCH/)
        assert.match(await alert.innerText(), /SIG_INVALID/)
        assert.match(await status.innerText(), /Verification failed/)
        assert.equal(await trigger.isDisabled(), true)
        assert.equal(await panel.locator('.controllers .invalid span').innerText(), 'ctrl_02')
        await activate(reset)
        assert.equal(await panel.locator('.events').count(), 0)
        assert.match(await status.innerText(), /Verification passed/)
        await activate(trigger)
        if (!mobile) {
          await panel.getByRole('note').waitFor({ timeout: 12500 })
          assert.match(await status.innerText(), /State restored/)
          assert.equal(await trigger.isEnabled(), true)
          await activate(reset)
        }
      }
      await close()
    }
    await enter('trace sdn')
    await modal.waitFor()
    assert.equal(await modal.locator('.events').count(), 0)
    await close()
    await activate(button(page, 'Networking'))
    await shortcut('projects')
    assert.match(await output.locator('.entry').last().textContent(), /netops.*sdn.*secure.*vxlan/s)
    await enter('skills')
    assert.match(await output.locator('.entry').last().textContent(), /Networking/)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(errors, [])
    console.log(
      (mobile ? 'Touch' : 'Desktop') +
        ' terminal, role changes, four diagrams, source links and SDN simulation passed',
    )
  } finally {
    await page.close()
  }
}
