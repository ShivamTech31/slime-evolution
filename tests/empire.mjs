import { chromium } from 'playwright'
import { Story } from '../src/story.js'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('tmp', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true })
  page.setDefaultTimeout(40000)
  page.on('pageerror', (e) => {
    console.log(e)
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(0, 800))
      errors.push(m.text())
    }
  })
  const url = 'http://127.0.0.1:4173/'
  const tap = (s) => page.tap(s, { force: true })
  const snap = async (n) => {
    await page.waitForTimeout(450)
    await page.screenshot({ path: 'tmp/' + n + '.jpg', quality: 96 })
    console.log(n)
  }
  await page.goto(url)
  await tap('#start')
  await page.waitForSelector('#take')
  await tap('#take')
  await page.waitForSelector('[data-do=resolve]')
  await snap('birth3')
  await tap('[data-do=resolve]')
  await page.waitForFunction(() => document.querySelector('#level').textContent === 'Lv. 2')
  const g = new Story()
  Object.assign(g.p, {
    lv: 207,
    cleared: 1,
    town: 5,
    flags: { nation: true, awaken: true, name: true },
    friend: 'Ranga',
    party: ['Ranga'],
    bag: [900, 120, 150],
    gathered: 1,
    shape: 'human',
  })
  g.prepare()
  async function load() {
    await page.reload()
    await page.evaluate((p) => localStorage.setItem('slime-journey-2', JSON.stringify(p)), g.p)
    await page.reload()
    await tap('#start')
    await page.waitForSelector('#take')
  }
  await load()
  await tap('[data-do=town]')
  await tap('[data-do=commission-0]')
  await tap('[data-do=tactic-1]')
  await snap('army3')
  await tap('[data-do=close]')
  await tap('#quest')
  await tap('[data-do=frontier]')
  await page.waitForFunction(() => document.querySelector('#quest span').textContent.includes('Road to'))
  await page.waitForFunction(() => document.querySelector('#level').textContent === 'Lv. 208')
  await snap('track3')
  g.p.explore = true
  g.p.districts = [0]
  await page.setViewportSize({ width: 1200, height: 600 })
  for (const n of [520, 701, 810]) {
    await page.evaluate(
      (distance) => localStorage.setItem('slime-settings', JSON.stringify({ quality: 'High', distance })),
      n === 520 ? 3.25 : 5.5,
    )
    g.p.face = n === 520 ? 0.45 : Math.PI
    g.p.hp = 3000
    g.p.lv = n
    g.prepare()
    g.p.z = g.mission.z + 10
    g.p.yaw = 0
    g.p.pitch = 0.15
    await load()
    await page.waitForTimeout(3000)
    await snap('region' + n)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
