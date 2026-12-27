import { chromium } from 'playwright'
import { Story } from '../src/story.js'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('tmp', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 860, height: 420 }, hasTouch: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  const g = new Story()
  g.p.lv = 3
  g.p.z = 6.7
  g.prepare()
  await page.addInitScript((p) => {
    if (location.protocol !== 'http:') return
    localStorage.setItem('slime-settings', JSON.stringify({ quality: 'Low' }))
    localStorage.setItem('slime-journey-2', JSON.stringify(p))
  }, g.p)
  page.setDefaultTimeout(60000)
  await page.goto('http://127.0.0.1:4173/')
  await page.tap('#start')
  await page.waitForSelector('#take')
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('slime-journey-2')))
  await page.tap('#take')
  assert.equal((await read()).lv, 3)
  // Release both keys on the first animation frame with an in-range prompt.
  // Host input round trips can otherwise carry a moving character past the herb.
  await page.evaluate(
    () =>
      new Promise((finish, reject) => {
        const send = (event) => {
          for (const code of ['KeyW', 'KeyA'])
            document.dispatchEvent(new KeyboardEvent(event, { code, bubbles: true }))
        }
        let frames = 0
        const check = () => {
          if (document.querySelector('#take.ready')) {
            send('keyup')
            finish()
            return
          }
          if (++frames > 300) {
            send('keyup')
            reject(new Error('Out of range'))
            return
          }
          requestAnimationFrame(check)
        }
        send('keydown')
        check()
      }),
  )
  await page.waitForTimeout(500)
  await page.keyboard.press('p')
  await page.tap('[data-do=close]')
  await page.waitForTimeout(3800)
  const before = await read()
  await page.screenshot({ path: 'tmp/before-herb.jpg', quality: 93 })
  await page.tap('#take')
  await page.waitForFunction(() => document.querySelector('#level').textContent === 'Lv. 4')
  const after = await read()
  for (const key of ['x', 'z', 'yaw', 'pitch', 'face']) assert.equal(before[key], after[key], key)
  assert.equal(after.active, 'heal')
  assert.equal(after.casts, 0)
  await page.screenshot({ path: 'tmp/after-herb.jpg', quality: 93 })
  await page.tap('#take')
  assert.equal((await read()).lv, 4)
  await page.tap('#cast')
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('slime-journey-2')).casts === 1)
  assert.deepEqual(errors, [])
  console.log('Walked to herb, tapped absorb, retained pose, prevented repeat, cast manually.')
} finally {
  await browser.close()
}
