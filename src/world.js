import * as T from 'three'
import { Batch, rng as seeded, TAU, tint, mix, polar, sceneryMaterial } from './sceneryMesh.js'
import { paintGround, grasslands } from './sceneryGround.js'
import { sky, waterfall, particles } from './sceneryAir.js'
import { gem, mushrooms, tree, gateway } from './sceneryLandmarks.js'

function cliffs(b, cave, rng) {
  const rock = cave ? 0x26303a : 0x64798b
  const moss = cave ? 0x3e4948 : 0x85b53c
  for (let i = 0; i < 79; i++) {
    const a = (TAU * i) / 79
    const r = rng(31.7, 34.8)
    const x = Math.sin(a) * r,
      z = -Math.cos(a) * r
    if (a > 0.33 && a < 0.57) continue
    const opening = Math.abs(x) < 8.4 && z < 0
    const h = opening ? rng(2, 5) : cave ? rng(14, 28) : rng(3, 10)
    const w = rng(3.2, 5.3)
    const tintRock = tint(rock, rng(0.66, 1.34))
    b.column(
      [
        [x, -4, z, w * 1.31, w * 1.31, tint(rock, 0.43)],
        [x, h * 0.28, z, w, w, tintRock],
        [x + 1, h * 0.62, z, w * 0.91, w * 0.91, rock],
        [x + 0.6, h * 0.92, z, w * 0.87, w * 0.87, tintRock],
        [x + 0.6, h, z, w * 0.84, w * 0.84, moss],
      ],
      7,
      a,
      0.45,
    )
    for (let j = 0; j < 3; j++) {
      const d = rng(26, 29)
      b.lump(
        Math.sin(a) * d,
        rng(-0.6, 0.55),
        -Math.cos(a) * d,
        rng(1.4, 3.3),
        rng(0.65, 2.6),
        rng(1.4, 3.3),
        tintRock,
        0.15,
        0,
        moss,
      )
    }
    if (cave && !opening) {
      const dx = x * 0.76,
        dz = z * 0.76
      const top = rng(10, 16)
      b.lump(dx, top + 2.5, dz, rng(6, 11), 4, rng(6, 11), rock, 0.17)
      for (let j = 0; j < 4; j++) {
        const [xx, , zz] = polar(dx, 0, dz, rng(1, 5), rng(0, TAU))
        const y = rng(5.3, top)
        const size = rng(0.45, 1.7)
        b.column(
          [
            [xx, y, zz, 0.025, 0.025, 0x6599b5],
            [xx + 0.14, y + (top - y) * 0.76, zz, size * 0.5, size * 0.5, 0x323e6b],
            [xx, top + 3, zz, size, size, 0x182650],
          ],
          6,
          a,
        )
      }
    }
  }
}

function batches(size) {
  const all = new Map()
  const get = (x, z) => {
    const key = Math.floor(x / size) + ',' + Math.floor(z / size)
    if (!all.has(key)) all.set(key, new Batch())
    return all.get(key)
  }
  get.finish = (parent, mat) => {
    for (const b of all.values()) b.addTo(parent, mat)
    all.clear()
  }
  return get
}

export function createWorld(scene, zone, low = false, portal = true) {
  const cave = zone === 'cave'
  const rng = seeded(cave ? 17873 : 76319)
  const group = new T.Group()
  group.name = cave ? 'Birth Cave' : 'Emerald Forest'
  const clock = { value: 0 }
  group.userData.time = clock
  scene.add(group)
  const oldFog = scene.fog,
    oldBackground = scene.background
  const fog = new T.FogExp2(cave ? 0x132338 : 0xabc2c4, cave ? 0.044 : 0.0205)
  const background = new T.Color(cave ? 0x9be5ff : 0x78d1fc)
  scene.fog = fog
  scene.background = background
  const skyLight = new T.HemisphereLight(
    cave ? 0xb8d8ff : 0xe1f3ff,
    cave ? 0x3d5064 : 0x97b894,
    cave ? 1.0 : 1.6,
  )
  const sun = new T.DirectionalLight(cave ? 0xcaffff : 0xffecbe, cave ? 1.34 : 2.35)
  const rim = new T.DirectionalLight(cave ? 0x87c4ff : 0xfff0c8, cave ? 1.4 : 0.95)
  sun.position.set(-13, 22, 8)
  rim.position.set(8, 12, -14)
  group.add(skyLight, sun, rim)

  const ground = paintGround(group, cave, rng, low)
  const { height, shade, paint, path } = ground
  const obstacles = []
  const glows = []
  const solid = batches(14),
    plants = batches(14)
  const staticMat = sceneryMaterial(clock, false, true)
  const back = new Batch()
  sky(group, cave, rng, back)
  cliffs(back, cave, rng)
  waterfall(group, cave, rng, back, glows)
  back.addTo(group, staticMat)
  if (portal) gateway(group, solid(0, cave ? -23 : 23), ground, cave, clock, rng)

  function cluster(x, z, h, violet) {
    const b = solid(x, z),
      y = height(x, z)
    if (cave) {
      violet = false
      h *= 0.79
    }
    const w = h * 0.14
    glows.push([x, y + h * 0.72, z + 0.21, violet ? 0xd775ff : 0x44eaff, h * 1.34])
    shade(x, z, w * 3.6, w * 2.8)
    paint(x, z, w * 4.7, w * 4.7, violet ? [174, 84, 232] : [33, 218, 255], 0.67)
    gem(b, x, y - 0.21, z, h, w, rng(-0.15, 0.15) * h, rng(-0.11, 0.11) * h, violet, rng)
    for (let j = 0; j < 6; j++) {
      const a = (TAU * j) / 6 + rng(-0.36, 0.36)
      const [dx, , dz] = polar(0, 0, 0, w * rng(0.8, 1.49), a)
      const xx = x + dx,
        zz = z + dz
      const q = h * rng(0.24, 0.77)
      gem(
        b,
        xx,
        height(xx, zz) - 0.18,
        zz,
        q,
        q * 0.16,
        dx * rng(0.45, 1.38),
        dz * rng(0.49, 1.38),
        violet,
        rng,
      )
    }
    if (h > 1.7 && Math.hypot(x, z) < 28) obstacles.push({ x, z, r: w * 1.46 })
  }

  function shrooms(x, z, h, violet) {
    h *= 0.32
    const b = solid(x, z)
    paint(x, z, h * 1.6, h * 1.6, violet ? [164, 75, 230] : [53, 205, 251], 0.49)
    for (let j = 0; j < 4; j++) {
      const [xx, , zz] = polar(x, 0, z, j === 0 ? 0 : h * rng(0.45, 1), rng(0, TAU))
      const q = j === 0 ? h : h * rng(0.31, 0.68)
      const y = height(xx, zz)
      mushrooms(b, xx, y, zz, q, violet, rng)
      shade(xx, zz, q * 0.71, q * 0.63, 0.48)
      if (q > 0.5) glows.push([xx, y + q * 0.67, zz + 0.21, violet ? 0xfc92ff : 0x52fcff, q * 2])
    }
  }

  if (cave) {
    // Frame the spawn with two color families and lead toward the portal.
    for (const [x, z, h, v] of [
      [-5.7, 9, 3.9, 0],
      [6.4, 8, 4.1, 1],
      [-7.4, 1.3, 5.1, 1],
      [7, -2, 5.6, 0],
      [-5, -10, 3.6, 0],
      [8.2, -14, 4.5, 1],
      [-9, -17, 7, 1],
      [13.4, 4.1, 6.4, 0],
      [-12, 7, 5.4, 0],
      [-6, 18, 3.8, 1],
      [10, 16, 5, 0],
    ]) {
      cluster(x, z, h, v)
    }
    for (let j = 0; j < 28; j++) {
      const a = (TAU * j) / 28
      if (Math.abs(Math.sin(a)) < 0.24 || (a > 0.32 && a < 0.62)) continue
      cluster(Math.sin(a) * 24, -Math.cos(a) * 24, rng(3, 7.2), rng() < 0.46)
    }
    for (const [x, z, h, v] of [
      [-3.2, 11.3, 0.97, 0],
      [4.1, 10.9, 1.48, 0],
      [-4.6, 7.6, 1.74, 1],
      [5.1, 5, 1.35, 0],
      [-4.5, 2.5, 1.95, 0],
      [7.7, 1.34, 1.54, 1],
      [-6, -4, 1.22, 1],
    ])
      shrooms(x, z, h, v)
    for (let i = 0; i < 42; i++) {
      const x = rng(-24, 24),
        z = rng(-24, 24)
      if (Math.abs(x) < 4 || Math.hypot(x, z) > 25 || path(x, z) < 1) continue
      shrooms(x, z, rng(0.54, 2.17), rng() < 0.35)
    }
  } else {
    const trunks = []
    const addTree = (x, z, s) => {
      if (trunks.some((t) => Math.hypot(x - t.x, z - t.z) < 4)) return
      trunks.push({ x, z })
      tree(solid(x, z), x, height(x, z), z, s, rng)
      shade(x, z, s * 2.92, s * 2.37, 0.74)
      shade(x + s * 2.82, z - s * 1.74, s * 6, s * 4, 0.45)
      if (Math.hypot(x, z) < 28) obstacles.push({ x, z, r: s * 0.94 })
    }
    for (const [x, z, s] of [
      [-8, 0.32, 1.25],
      [7, -2, 1.08],
      [-5, -12, 0.97],
      [12, 10, 1.46],
      [-16, 11, 1.35],
      [17, 2, 1.1],
      [8, -16, 0.96],
      [-12, -9, 1.16],
    ])
      addTree(x, z, s)
    for (let j = 0; j < 45; j++) {
      const x = rng(-23, 23),
        z = rng(-23, 23)
      if (Math.abs(x) < 5 || Math.hypot(x, z) > 24 || (Math.abs(x) < 12 && z > 2 && z < 20) || path(x, z) < 2)
        continue
      addTree(x, z, rng(0.74, 1.38))
    }
    for (let i = 0; i < 40; i++) {
      const a = (i * TAU) / 40
      if (Math.abs(Math.sin(a)) < 0.16 || (a > 0.29 && a < 0.65)) continue
      addTree(Math.sin(a) * 26, -Math.cos(a) * 26, rng(0.82, 1.6))
    }
    cluster(-6, 1, 2.2, 0)
    cluster(9, -9, 2.5, 1)
    cluster(-12, 18, 3.2, 1)
  }
  for (let i = 0; i < 215; i++) {
    const x = rng(-27, 27),
      z = rng(-27, 27)
    if (Math.hypot(x, z) > 27 || Math.abs(x) < 3.2 || path(x, z) < 0.8) continue
    if (!cave && Math.abs(x) < 10 && z > 4 && z < 18) continue
    const b = solid(x, z),
      w = rng(0.29, 1.12)
    b.lump(
      x,
      height(x, z) - w * 0.18,
      z,
      w,
      w * rng(0.54, 1.15),
      w * 0.77,
      cave ? 0x415681 : 0x66777c,
      0.17,
      0,
      cave ? 0x314544 : 0x9cc547,
    )
    shade(x, z, w * 1.8, w * 1.5, 0.75)
  }
  grasslands(cave, ground, rng, plants, low)
  particles(group, cave, rng, clock, glows)
  plants.finish(group, sceneryMaterial(clock, true, false))
  solid.finish(group, staticMat)

  return {
    height,
    obstacles,
    update(time, dt, camera) {
      clock.value = time
    },
    dispose() {
      const materials = new Set()
      group.traverse((obj) => {
        obj.geometry?.dispose()
        if (obj.material) materials.add(obj.material)
      })
      materials.forEach((mat) => {
        mat.map?.dispose()
        mat.dispose()
      })
      group.removeFromParent()
      if (scene.fog === fog) scene.fog = oldFog
      if (scene.background === background) scene.background = oldBackground
    },
  }
}
