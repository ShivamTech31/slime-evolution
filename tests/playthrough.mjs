import { chromium } from 'playwright'
import { Game } from '../src/game.js'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('tmp', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  page.on('console', (e) => {
    if (e.type() === 'error') {
      errors.push(e.text())
      console.log('browser error', e.text())
    }
  })
  page.setDefaultTimeout(45000)
  const tap = (sel) => page.tap(sel)
  const check = async (str) =>
    page.waitForFunction((s) => document.querySelector('#quest')?.innerText.includes(s), str)
  const snap = async (name) => page.screenshot({ path: 'tmp/' + name + '.jpg', quality: 92 })
  const load = () => page.evaluate(() => JSON.parse(localStorage.getItem('slime-adventure-1')))
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await snap('landscape')
  await tap('#guide')
  await tap('[data-do=language]')
  await snap('help')
  await tap('[data-do=close]')
  await tap('#classic')
  await page.waitForSelector('#stats')
  await tap('#take')
  await check('Giant Bee')
  assert.equal((await load()).lv, 2)
  console.log('Absorbed first plant with touch')
  await page.keyboard.down('w')
  await page.keyboard.down('j')
  await check('Absorb Giant Bee')
  await page.keyboard.up('w')
  await page.keyboard.up('j')
  await snap('fight')
  await tap('#take')
  await check('Venom')
  assert.equal((await load()).active, 'poison')
  await tap('#cast')
  await page.waitForFunction(() => document.querySelector('#quest')?.innerText.includes('Venom') === false)
  await tap('[data-do=skills]')
  await page.waitForSelector('[data-do=fusion]')
  await tap('[data-do=fusion]')
  await snap('fusion')
  await tap('[data-do=close]')
  await tap('[data-do=pause]')
  await tap('[data-do=home]')
  await page.waitForSelector('#classic')
  await page.waitForFunction(() => document.querySelector('#classic').innerText.includes('Continue'))
  assert.equal((await load()).casts, 1)
  await page.context().setOffline(true)
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForFunction(() => document.querySelector('#classic').innerText.includes('Continue'))
  console.log('restored title')
  await tap('#classic')
  await page.waitForSelector('#stats')
  await page.waitForFunction(() => document.getElementById('spell').textContent === 'Venom Sting')
  console.log('Enemy defeated, absorbed and cast. Offline reload retained magic.')
  const g = new Game()
  Object.assign(g.p, {
    zone: 'forest',
    lv: 11,
    form: 1,
    bag: [150, 22, 20],
    gathered: 1,
    absorbed: 5,
    casts: 2,
    visited: true,
    skills: { poison: 1, web: 1 },
    active: 'poison',
  })
  await page.addInitScript((p) => localStorage.setItem('slime-adventure-1', JSON.stringify(p)), g.p)
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForFunction(() => document.querySelector('#classic').innerText.includes('Continue'))
  console.log('restored title')
  await tap('#classic')
  await check('Befriend')
  await tap('#take')
  await page.fill('#name', 'साथी')
  await tap('[data-do=name]')
  await tap('[data-do=town]')
  await tap('[data-do=build]')
  assert.equal((await load()).town, 1)
  assert.equal((await load()).friend, 'साथी')
  await tap('[data-do=skills]')
  await tap('[data-do=fusion]')
  await tap('[data-do=fuse-venomweb]')
  assert.equal((await load()).active, 'venomweb')
  console.log('Naming, building and skill fusion passed')
  await snap('built')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
