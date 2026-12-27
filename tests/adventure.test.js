import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, dist } from '../src/game.js'
import { spells, monsters, builds, portal } from '../src/catalog.js'

function advance(g, seconds, input = {}) {
  for (let i = 0; i < Math.ceil(seconds * 60); i++) g.tick(1 / 60, input)
}
function approach(g, x, z) {
  const steps = Math.ceil((Math.hypot(x - g.p.x, z - g.p.z) * 60) / 5)
  for (let i = 0; i < steps; i++) {
    if (dist(g.p, { x, z }) < 0.15) break
    g.tick(1 / 60, { x: x - g.p.x, z: z - g.p.z })
  }
}
function defeat(g, type) {
  const e = g.zone.enemies.find((e) => e.type === type && !e.respawn)
  assert.ok(e)
  approach(g, e.x, e.z + 1)
  for (let i = 0; e.hp && i < 1200 && !g.dead; i++) {
    if (i % 120 === 0) g.act('cast')
    g.tick(1 / 60, { attack: true })
  }
  assert.equal(e.hp, 0, type + ' survived')
  assert.equal(g.dead, false, 'Died at ' + type)
  assert.equal(g.available(), e)
  g.act('take')
  assert.equal(g.p.active, monsters[type][4])
}
test('play chapter from a fresh save through evolution, gate, all powers, boss and settlement', () => {
  const events = [],
    g = new Game(null, (k) => events.push(k)),
    p = g.p
  assert.equal(g.interact(), 'Absorb')
  g.act('take')
  assert.equal(p.lv, 2)
  for (const type of ['bee', 'spider', 'rabbit', 'bat', 'golem']) defeat(g, type)
  assert.equal(g.stage, 1)
  assert.equal(g.fuse('venomweb'), true)
  assert.equal(g.fuse('storm'), true)
  assert.equal(g.fuse('nova'), false)
  approach(g, 0, -23)
  g.act('take')
  assert.equal(p.zone, 'forest')
  assert.equal(g.interact(), 'Befriend')
  assert.equal(g.befriend('  '), false)
  assert.ok(g.befriend('Mochi'))
  assert.ok(g.build())
  assert.ok(g.build())
  for (const type of ['wolf', 'fairy', 'icewolf', 'ghost', 'shadow']) defeat(g, type)
  assert.equal(g.stage, 2)
  for (const k of ['nova', 'eclipse', 'phoenix']) assert.ok(g.fuse(k))
  defeat(g, 'guardian')
  assert.ok(events.includes('win'))
  assert.equal(Object.keys(p.skills).length, 16)
  assert.ok(g.build())
  advance(g, 35)
  const restored = new Game(JSON.parse(JSON.stringify(p)))
  assert.deepEqual(restored.p, p)
  assert.equal(restored.p.friend, 'Mochi')
  assert.equal(restored.p.form, 2)
  assert.equal(restored.p.town, 3)
})
test('mana and cooldowns, mastery, poison, frozen target, resistance and health recovery', () => {
  const g = new Game(),
    p = g.p
  g.act('cast')
  assert.equal(p.casts, 0)
  g.act('take')
  defeat(g, 'bee')
  const e = g.target(),
    hp = e.hp
  g.act('cast')
  g.act('cast')
  assert.equal(p.casts, 1)
  assert.equal(p.mp, g.maxMp - spells.poison.cost)
  advance(g, 0.45)
  assert.ok(e.hp < hp && e.dot)
  advance(g, 5)
  assert.equal(e.dot, 0)
  advance(g, 36)
  defeat(g, 'bee')
  assert.equal(p.skills.poison, 2)
  p.skills.heal = 1
  p.active = 'heal'
  p.hp = 1
  p.mp = 0
  g.act('cast')
  assert.equal(p.hp, 1)
  p.mp = 50
  g.act('cast')
  assert.ok(p.hp > 1)
})
test('gates, dodges, defeat, respawn, building costs and repeated fusion', () => {
  const g = new Game(),
    p = g.p
  Object.assign(p, portal.cave)
  g.act('take')
  assert.equal(p.zone, 'cave')
  g.act('jump')
  advance(g, 0.25)
  assert.ok(g.y > 1)
  g.act('dash')
  advance(g, 1)
  assert.equal(g.y, 0)
  Object.assign(p, { x: 0, z: 5, hp: 1 })
  advance(g, 3)
  assert.equal(g.dead, true)
  g.spawn()
  assert.equal(p.hp, 100)
  Object.assign(p, { zone: 'forest', bag: [0, 0, 0] })
  assert.equal(g.build(), false)
  for (const b of builds) {
    p.bag = [...b.cost]
    assert.ok(g.build())
    assert.deepEqual(p.bag, [0, 0, 0])
  }
  assert.equal(g.build(), false)
  p.skills = { ice: 1, fire: 1 }
  assert.ok(g.fuse('nova'))
  assert.equal(g.fuse('nova'), false)
})
