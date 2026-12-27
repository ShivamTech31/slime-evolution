import { chromium } from 'playwright'
import { Game } from '../src/game.js'
import { mkdirSync } from 'node:fs'
mkdirSync('tmp', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, hasTouch: true })
  page.on('pageerror', (e) => console.error(e))
  page.on('console', (m) => {
    if (m.type() !== 'info') console.log(m.text().slice(0, 500))
  })
  const snap = async (name) => {
    await page.waitForTimeout(500)
    await page.screenshot({ path: 'tmp/' + name + '.jpg', quality: 90 })
  }
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
  await snap('home')
  await page.click('#start')
  await page.waitForTimeout(4300)
  await snap('game')
  await page.keyboard.press('e')
  await page.waitForTimeout(700)
  await page.keyboard.press('k')
  await snap('menu')
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 844, height: 390 })
  await snap('phone')
  const g = new Game()
  Object.assign(g.p, {
    lv: 20,
    form: 2,
    town: 5,
    zone: 'forest',
    friend: 'Pip',
    skills: { poison: 1, fire: 1 },
    active: 'fire',
    gathered: 1,
    absorbed: 2,
    casts: 1,
  })
  await page.goto('about:blank')
  await page.addInitScript((p) => localStorage.setItem('slime-adventure-1', JSON.stringify(p)), g.p)
  await page.setViewportSize({ width: 1240, height: 700 })
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
  await page.click('#start')
  await page.waitForTimeout(1500)
  await snap('forest')
} finally {
  await browser.close()
}
