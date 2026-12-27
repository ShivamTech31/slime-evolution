import test from 'node:test'
import assert from 'node:assert/strict'
import { Story } from '../src/story.js'
import { dist } from '../src/game.js'
import { levels } from '../src/journey.js'
function walk(g, t) {
  const p = g.p
  for (let i = 0; i < 500 && dist(p, t) > 0.8; i++) {
    const dx = t.x - p.x,
      dz = t.z - p.z
    g.tick(1 / 60, {
      x: dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw),
      z: dz * Math.cos(p.yaw) + dx * Math.sin(p.yaw),
    })
  }
  assert.ok(dist(p, t) < 1)
}
const pose = (p) => [p.x, p.z, p.yaw, p.pitch, p.face]
test('Walk, search, absorb one item and cast by choice without changing position or view', () => {
  const g = new Story(),
    p = g.p
  p.yaw = 0.53
  p.pitch = 0.44
  g.resolve()
  walk(g, g.mission)
  g.act('jump')
  for (let i = 0; i < 60; i++) g.tick(1 / 60, {})
  for (const title of ['Hipokute herb', 'Brew a potion', 'Magic ore', 'Crystal vein', 'Store spring water']) {
    const m = g.mission
    assert.equal(m.title, title)
    assert.ok(!g.interact())
    const start = pose(p)
    g.act('take')
    assert.equal(g.mission, m)
    assert.ok(!g.located)
    g.scan()
    assert.ok(g.located)
    for (let i = 0; i < 370; i++) g.tick(1 / 60, {})
    assert.ok(!g.located)
    assert.deepEqual(pose(p), start)
    walk(g, m)
    const here = pose(p)
    g.act('take')
    assert.deepEqual(pose(p), here)
    assert.equal(g.mission, levels[p.lv - 1])
    assert.equal(p.casts, 0)
    assert.equal(g.interact(), '')
  }
  assert.equal(p.active, 'water')
  assert.equal(p.skills.heal, 1)
  assert.equal(p.skills.mana, 1)
  assert.equal(p.skills.armor, 1)
  assert.equal(p.armor, 0)
  p.mp = 0
  p.active = 'mana'
  g.act('cast')
  assert.ok(p.mp > 18)
  p.active = 'armor'
  g.act('cast')
  assert.ok(p.armor > 0)
  p.mp = g.maxMp
  p.active = 'heal'
  p.hp = 5
  g.act('cast')
  assert.ok(p.hp > 5)
  assert.equal(p.casts, 3)
})
test('Floor clear waits for player input at stairs, survives reload and does not skip the next enemy', () => {
  const g = new Story(),
    p = g.p
  p.lv = levels.findIndex((m) => m.floor === 1) + 1
  g.prepare()
  for (const e of g.zone.enemies) e.hp = 0
  while (!p.crossing) {
    const [, drop] = g.quest()
    walk(g, drop)
    const before = pose(p)
    g.act('take')
    assert.deepEqual(pose(p), before)
  }
  const save = new Story(JSON.parse(JSON.stringify(p)))
  assert.equal(save.interact(), '')
  assert.equal(save.target(), null)
  const here = pose(save.p)
  save.scan()
  save.act('take')
  assert.deepEqual(pose(save.p), here)
  assert.ok(save.p.crossing)
  walk(save, save.mission)
  const gate = pose(save.p)
  save.act('take')
  assert.deepEqual(pose(save.p), gate)
  assert.equal(save.mission.floor, 2)
  assert.ok(save.target())
})
test('Combat loot must be picked up in person, gives a usable spell and cannot drag the player', () => {
  const g = new Story(),
    p = g.p
  p.lv = 13
  g.prepare()
  const enemy = g.target()
  g.hit(enemy, enemy.hp, 'attack')
  g.act('take')
  assert.equal(p.skills.venom, undefined)
  walk(g, enemy)
  const before = pose(p)
  g.act('take')
  assert.equal(p.active, 'venom')
  assert.deepEqual(pose(p), before)
  const next = g.target()
  const hp = next.hp
  g.cast()
  for (let i = 0; i < 42; i++) g.tick(1 / 60, {})
  assert.ok(next.hp < hp)
  assert.deepEqual(pose(p).slice(0, 4), before.slice(0, 4))
})
