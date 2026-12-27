import { crossGate } from './walk.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Story } from '../src/story.js'
import { levels, chapters } from '../src/journey.js'
import { spells } from '../src/catalog.js'
test('Whole route including 100 trials, save restore at each checkpoint and postgame return', () => {
  let g = new Story()
  assert.equal(chapters.length, 29)
  for (let n = 1; n <= levels.length; n++) {
    g = new Story(JSON.parse(JSON.stringify(g.p)))
    crossGate(g)
    const p = g.p,
      m = g.mission
    assert.equal(p.lv, n)
    if (n === 30) assert.equal(m.verb, 'Build')
    if (n === 13) assert.equal(p.dragon, 'In storage')
    if (m.count) {
      assert.equal(g.resolve(), false)
      while (g.target()) {
        const e = g.target()
        assert.ok(spells[e.spell])
        p.x = e.x
        p.z = e.z + 1
        for (let i = 0; i < 2000 && e.hp; i++) {
          if (i % 60 === 0) g.cast()
          g.tick(1 / 60, { attack: true })
        }
        assert.equal(e.hp, 0, m.title)
        assert.equal(g.dead, false, m.title)
      }
      for (let i = 0; i < m.count; i++) {
        let [, goal] = g.quest()
        p.x = goal.x
        p.z = goal.z
        assert.ok(g.resolve())
      }
    } else {
      p.x = m.x
      p.z = m.z + 0.1
      if (m.verb === 'Jump' || m.verb === 'Dash') {
        g.act(m.verb.toLowerCase())
        for (let i = 0; i < 30; i++) g.tick(1 / 60, {})
      } else if (m.verb === 'Decode') {
        g.solve((g.pattern[0] + 1) % 3)
        assert.equal(g.answer, 0)
        for (const x of g.pattern) g.solve(x)
      } else assert.ok(g.resolve('trade'), n + ' ' + m.title)
    }
    assert.ok(p.lv > n || p.cleared, 'stuck ' + n)
  }
  crossGate(g)
  assert.equal(g.p.dragon, 'Free')
  assert.equal(g.p.town, 5)
  assert.ok(g.p.skills.abyss && g.p.flags.revive && g.p.flags.nation)
  assert.ok(g.p.shapes.includes('human'))
  assert.ok(g.p.party.includes('Ranga'))
  g.dungeon()
  crossGate(g)
  assert.equal(g.mission.floor, 101)
  g.dungeon(true)
  crossGate(g)
  assert.equal(g.room, 'Tempest')
})
test('Cannot skip encounters by gaining xp or interacting at a distance', () => {
  const g = new Story()
  g.p.z = 20
  g.act('take')
  assert.equal(g.p.lv, 1)
  g.p.z = 11
  g.act('take')
  g.resolve()
  assert.equal(g.p.lv, 2)
  g.act('take')
  assert.equal(g.p.lv, 2)
  assert.equal(g.canBuild(), false)
})
test('All animated campaign actors build and dispose', async () => {
  const { createActor } = await import('../src/models.js')
  const props = new Set(['relic', 'ore', 'wood', 'site', 'spring', 'light', 'gate', 'plant'])
  for (const type of new Set(['hero', 'gel', 'awakened', ...levels.map((m) => m.model)])) {
    if (props.has(type)) continue
    const a = createActor(type)
    a.update(0.1, 0.02, 1, 0.2, 0, 0.1)
    assert.ok(a.group.children.length > 0, type)
    a.dispose()
  }
})
test('Name, consent, memory and treaty gates use the same actions as touch input', () => {
  let panel = ''
  const g = new Story(null, (id) => {
    panel = id
  })
  for (const verb of ['Pledge', 'Name', 'Treaty', 'Decode']) {
    delete g.p.crossing
    g.p.lv = 1 + levels.findIndex((m) => m.verb === verb)
    g.prepare()
    const m = g.mission
    g.p.x = m.x
    g.p.z = m.z + 1
    g.act('take')
    assert.equal(panel, g.panel)
    if (verb === 'Name') {
      g.p.mp = 2
      assert.ok(!g.resolve())
      g.p.mp = 50
    }
    if (verb === 'Decode') {
      assert.ok(!g.resolve())
      for (const i of g.pattern) g.solve(i)
    } else assert.ok(g.resolve('guard'))
  }
  assert.equal(g.p.guard, 1)
  assert.ok(g.p.party.includes('Ranga'))
})
