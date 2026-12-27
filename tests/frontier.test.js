import { crossGate } from './walk.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Story } from '../src/story.js'
import { levels } from '../src/journey.js'
import { spells } from '../src/catalog.js'
function cleared() {
  const g = new Story()
  Object.assign(g.p, {
    lv: levels.length,
    cleared: 1,
    town: 5,
    party: ['Diablo'],
    friend: 'Diablo',
    shape: 'human',
    flags: { nation: true, awaken: true },
    bag: [5000, 400, 500],
    active: 'sun',
    skills: { sun: 1 },
  })
  g.prepare()
  return g
}
test('District costs, tactics, return home and partial beacons persist', () => {
  const g = cleared()
  for (let i = 0; i < 4; i++) {
    assert.ok(g.commission(i))
    assert.ok(!g.commission(i))
  }
  assert.ok(g.commission(4))
  assert.equal(g.squad.length, 2)
  g.frontier()
  crossGate(g)
  const target = g.quest()[1]
  g.p.x = target.x
  g.p.z = target.z
  g.take()
  assert.equal(g.p.beacon, 1)
  g.frontier()
  crossGate(g)
  assert.equal(g.p.lv, 207)
  const save = new Story(JSON.parse(JSON.stringify(g.p)))
  save.frontier()
  crossGate(save)
  assert.equal(save.p.beacon, 1)
  assert.equal(save.p.lv, 208)
  assert.equal(save.squad.length, 2)
})
test('Simulate levels 208–1001 through movement triggers, battles, seals and contracts', () => {
  let g = cleared()
  g.commission(0)
  g.commission(1)
  g.commission(3)
  g.p.tactic = 1
  g.frontier()
  crossGate(g)
  for (let lv = 208; lv <= 1001; lv++) {
    crossGate(g)
    const p = g.p,
      m = g.mission
    assert.equal(p.lv, lv)
    if (m.count) {
      assert.ok(spells[m.spell])
      while (g.target()) {
        const e = g.target()
        p.x = e.x
        p.z = e.z + 1
        for (let i = 0; i < 600 && e.hp; i++) {
          if (i % 60 === 0) {
            p.active = 'sun'
            g.cast()
          }
          g.tick(1 / 60, { attack: true })
        }
        assert.equal(e.hp, 0, 'enemy at ' + lv)
        assert.ok(!g.dead)
      }
    }
    for (let n = 0; n < 6 && p.lv === lv; n++) {
      const marker = g.quest()[1]
      p.x = marker.x
      p.z = marker.z
      if (m.verb === 'Decode') {
        for (const i of g.pattern) g.solve(i)
      } else assert.ok(g.resolve('trade'), 'resolve ' + lv)
    }
    assert.equal(p.lv, lv + 1)
    if (lv % 10 === 0) g = new Story(JSON.parse(JSON.stringify(p)))
  }
  assert.equal(g.p.outposts, 80)
})
test('Dragon breath fans out with visible lead time and respects jump evasion', () => {
  const g = cleared()
  g.p.explore = true
  g.p.lv = 810
  g.prepare()
  const e = g.target()
  g.p.z = e.z + 4
  g.p.x = e.x
  e.special = 0
  e.cd = 10
  g.iframes = 0
  g.tick(0.01, {})
  assert.equal(g.danger.length, 5)
  assert.ok(g.danger.every((spot) => spot.life > 0.85))
  g.y = 1.3
  g.vy = 1
  for (const spot of g.danger) spot.life = 0.001
  const hp = g.p.hp
  g.tick(0.02, {})
  assert.equal(g.p.hp, hp)
  assert.equal(g.danger.length, 0)
})
