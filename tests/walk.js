import assert from 'node:assert/strict'
export function crossGate(g) {
  if (!g.p.crossing) return
  const p = g.p,
    m = g.mission
  assert.equal(g.resolve(), false, 'Travel cannot be used remotely')
  for (let n = 0; n < 850 && !g.interact(); n++) {
    const dx = m.x - p.x,
      dz = m.z - p.z
    g.tick(1 / 60, {
      x: dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw),
      z: dz * Math.cos(p.yaw) + dx * Math.sin(p.yaw),
    })
  }
  assert.equal(g.interact(), 'Travel')
  const before = [p.x, p.z, p.yaw, p.pitch, p.face]
  assert.ok(g.resolve())
  assert.deepEqual([p.x, p.z, p.yaw, p.pitch, p.face], before)
  assert.ok(!p.crossing)
}
