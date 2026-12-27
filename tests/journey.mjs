import { chromium } from 'playwright'
import { Story } from '../src/story.js'
import { levels } from '../src/journey.js'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, hasTouch: true })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.log(m.text().slice(0, 1600))
    }
  })
  page.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  page.setDefaultTimeout(60000)
  await page.addInitScript(
    () =>
      location.protocol === 'http:' &&
      localStorage.setItem('slime-settings', JSON.stringify({ quality: 'Low' })),
  )
  const url = 'http://127.0.0.1:4173/'
  const snap = async (name) => {
    await page.waitForTimeout(700)
    await page.screenshot({ path: 'tmp/' + name + '.jpg', quality: 94 })
    console.log(name)
  }
  const tap = (s) => page.tap(s, { force: true })
  const level = (n) =>
    page.waitForFunction((n) => document.getElementById('level')?.textContent === 'Lv. ' + n, n)
  await page.goto(url, { waitUntil: 'networkidle' })
  if (!process.env.CHECKPOINTS) {
    await snap('title2')
    await page.setViewportSize({ width: 390, height: 844 })
    await snap('portrait2')
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.setViewportSize({ width: 844, height: 390 })
    await tap('#start')
    await level(1)
    await page.waitForTimeout(2300)
    await snap('birth2')
    await tap('#take')
    await page.waitForSelector('[data-do=resolve]')
    await snap('intro2')
    await tap('[data-do=resolve]')
    await level(2)
    await page.keyboard.down('w')
    await page.waitForFunction(() => document.querySelector('#quest span').innerText.includes('2 m'))
    await page.keyboard.press('Space')
    await page.keyboard.up('w')
    await level(3)
    await tap('[data-do=close]')
    await page.setViewportSize({ width: 844, height: 390 })
    await snap('mobile2')
    await page.keyboard.press('l')
    await snap('journal2')
    await page.keyboard.press('Escape')
    await page.reload()
    await tap('#start')
    await level(3)
  }
  await page.setViewportSize({ width: 870, height: 490 })
  for (const [n, name] of [
    [9, 'dragon2'],
    [13, 'fight2'],
    [54, 'town2'],
    [80, 'council2'],
    [105, 'floor2'],
    [205, 'final2'],
  ]) {
    const g = new Story(),
      p = g.p
    p.lv = n
    p.gathered = 1
    p.flags.name = n > 11
    p.shape = n >= 40 ? 'human' : 'gel'
    p.town = n > 53 ? 5 : 0
    p.friend = n >= 30 ? 'Ranga' : ''
    g.prepare()
    p.z = g.mission.z + (n === 13 ? 2 : 9)
    p.yaw = 0
    p.pitch = 0.18
    p.x = g.mission.x
    await page.reload()
    await page.evaluate((p) => localStorage.setItem('slime-journey-2', JSON.stringify(p)), p)
    await page.reload()
    await tap('#start')
    await level(n)
    await snap(name)
    if (n === 13) {
      await page.keyboard.down('j')
      await page.waitForFunction(() => document.querySelector('#quest span').innerText.includes('Absorb'))
      await page.keyboard.up('j')
      await tap('#take')
      await level(14)
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
