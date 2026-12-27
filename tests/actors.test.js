import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createActor } from '../src/models.js'
test('Each actor has finite animated geometry, survives disposal of a shared model', () => {
  for (const type of 'gel awakened dragon drake lizard serpent centipede dire hero human kijin orc demon inferno knight slime magical elemental bee spider bat rabbit ghost fairy golem goblin guardian wolf icewolf shadow'.split(
    ' ',
  )) {
    const a = createActor(type),
      b = createActor(type)
    a.dispose()
    for (const m of [0, 1]) {
      b.update(1, 0.016, m, 0.12, 0.1, 0.2)
      b.group.updateMatrixWorld()
      b.group.traverse((o) => {
        assert.ok(o.matrixWorld.elements.every(Number.isFinite), type)
        if (o.geometry?.attributes.paint) {
          for (const attr of Object.values(o.geometry.attributes))
            assert.ok(attr.array.every(Number.isFinite), type)
          assert.ok(o.castShadow, type)
        }
      })
    }
    b.dispose()
  }
})
