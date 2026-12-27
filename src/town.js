import { Rig, surfaceMaterial, contactShadow } from './creatureGeometry.js'
import * as T from 'three'
export function prop(id) {
  const rig = new Rig(),
    b = rig.part('body')
  const wood = 0x482a1a,
    trim = 0xb09150,
    stone = 0x635d58,
    wall = 0xcab99b,
    roof = id === 'home' ? 0x873b23 : 0x415161
  function box(x, y, z, w, h, d, c, rot) {
    b.add(new T.BoxGeometry(), [x, y, z], [w, h, d], c, rot)
  }
  if (id === 'passage') {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 6; j++)
        box(side * 1.51, j * 0.46 + 0.23, 0, 0.59, 0.44, 0.68, j % 2 ? stone : 0x48525a)
      box(side * 1.51, 2.78, 0, 0.78, 0.21, 0.8, trim)
      b.gem(side * 1.51, 3.2, 0, 0.19, 0.39, 0.19, 0x81e5ff, undefined, 1)
    }
    for (let j = 0; j <= 12; j++) {
      const a = (j * Math.PI) / 12
      box(Math.cos(a) * 1.5, 2.74 + Math.sin(a) * 1.52, 0, 0.59, 0.38, 0.68, j === 6 ? trim : stone, [
        0,
        0,
        a,
      ])
    }
    for (let j = 0; j < 3; j++) box(0, 0.044 + j * 0.06, -j * 0.45, 2.7, 0.09, 0.45, stone)
  } else if (id === 'wood') {
    for (let j = -1; j <= 1; j++) b.rod([-0.8, 0.18, j * 0.29], [0.8, 0.18, j * 0.29], 0.16, 0.14, wood)
  } else if (id === 'ore' || id === 'relic') {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        h = 0.38 + 0.45 * Math.abs(Math.sin(i))
      b.stone(0.39 * Math.cos(a), 0.16, 0.39 * Math.sin(a), 0.37, 0.22, 0.36, stone)
      b.gem(
        0.29 * Math.cos(a),
        h * 0.62,
        0.29 * Math.sin(a),
        0.14,
        h * 0.56,
        0.16,
        id === 'ore' ? 0xfab857 : 0x60e8ff,
        [0.26 * Math.sin(a), a, -0.38 * Math.cos(a)],
        0.65,
      )
    }
  } else if (id === 'plant') {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        h = i % 2 ? 0.52 : 0.81
      b.feather([0, 0, 0], [0.5 * Math.cos(a), h, 0.5 * Math.sin(a)], 0.18, 0.1, [0x139856, 0xa4ff35], 0.7)
      b.oval(
        0.22 * Math.cos(a),
        0.85,
        0.22 * Math.sin(a),
        0.13,
        0.21,
        0.13,
        [0xff9f37, 0xfff782],
        undefined,
        1,
      )
    }
    b.gem(0, 1.06, 0, 0.13, 0.23, 0.13, 0xfffdc9, undefined, 1)
  } else if (id === 'camp') {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      b.stone(0.57 * Math.sin(a), 0.11, 0.57 * Math.cos(a) + 0.6, 0.19, 0.16, 0.18, stone)
    }
    for (const s of [-1, 1]) {
      box(s * 0.6, 0.77, -0.75, 0.1, 2.15, 1.65, 0x927854, [0, 0, 0.63 * s])
      b.rod([s * 1.26, 0, 0.15], [-0.18 * s, 1.93, 0.15], 0.055, 0.043, wood)
      box(0, 0.2, 0.6, 1, 0.18, 0.18, wood, [0, s * 0.7, 0])
    }
    for (let i = -1; i < 2; i++)
      b.feather(
        [i * 0.13, 0.22, 0.6],
        [i * 0.27, 0.94 - Math.abs(i * 0.27), 0.62],
        0.185,
        0.19,
        [0xff4518, 0xffeb40],
        1,
      )
  } else if (id === 'farm') {
    box(0, 0.09, 0, 3, 0.22, 2.6, wood)
    for (let i = -3; i < 4; i++)
      for (const z of [-0.86, 0, 0.86]) {
        b.rod([i * 0.38, 0.2, z], [i * 0.38, 0.88, z], 0.045, 0.02, 0x9dc841)
        for (const s of [-1, 1])
          b.feather([i * 0.38, 0.46, z], [i * 0.38 + 0.16 * s, 0.93, z], 0.105, 0.1, [0xe58821, 0xffdf60])
      }
    for (const z of [-1.34, 1.34]) {
      box(0, 0.45, z, 3.22, 0.16, 0.12, trim)
      for (let i = -2; i < 3; i++) box(i * 0.78, 0.37, z, 0.14, 0.8, 0.14, wood)
    }
  } else {
    const tower = id === 'tower',
      h = tower ? 4.2 : 2.1
    if (tower) b.rod([0, 0, 0], [0, h, 0], 1.38, 1.1, [stone, wall])
    else box(0, h * 0.5, 0, 2.6, h, 2.1, wall)
    for (const x of [-1.21, 1.21])
      for (const z of [-1, 1]) if (!tower) box(x, h * 0.5, z, 0.23, h, 0.23, wood)
    for (let i = 0; i < 4; i++) {
      const r = (2 - i * 0.43) * (tower ? 0.88 : 1.1)
      b.rod([0, h + i * 0.34, 0], [0, h + 0.53 + i * 0.34, 0], r, r - 0.61, [0x242550, roof])
    }
    box(0, h, 0, 2.95, 0.24, 2.45, wood)

    const depth = tower ? 1.31 : 1.12
    box(0, 0.14, 0, 2.77, 0.28, 2.25, stone)
    box(0, 0.76, depth, 0.85, 1.5, 0.27, wood)
    for (const x of [-0.33, -0.17, 0, 0.17, 0.33]) box(x, 0.7, depth + 0.14, 0.14, 1.26, 0.025, 0xbb6436)
    for (const y of [0.24, 1.21]) box(0, y, depth + 0.17, 0.81, 0.075, 0.04, wood)
    box(0, 1.52, depth, 0.99, 0.15, 0.38, trim)
    box(0, 0.08, depth + 0.29, 1.16, 0.16, 0.51, stone)
    if (tower) {
      for (const y of [1.89, 3.99]) b.rod([0, y, 0], [0, y + 0.13, 0], 1.4, 1.4, trim)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        box(Math.sin(a) * 1.19, 3.05, Math.cos(a) * 1.19, 0.32, 0.85, 0.11, 0x47d9ff, [0, a, 0])
      }
    } else {
      for (const s of [-1, 1]) {
        box(s * 1.31, 0.97, 0, 0.09, 0.94, 1, wood)
        for (const z of [-0.21, 0.21]) box(s * 1.37, 0.98, z, 0.05, 0.69, 0.34, 0xffcd59)
        box(s * 1.37, 0.98, 0, 0.08, 0.07, 0.95, wood)
        for (let i = 0; i < 6; i++) {
          b.oval(s * 1.48, 0.36, i * 0.31 - 0.84, 0.26, 0.29, 0.24, 0x70ac40)
          b.oval(s * 1.6, 0.53, i * 0.31 - 0.84, 0.084, 0.09, 0.09, i % 2 ? 0xff5d76 : 0xffe498)
        }
      }
      box(0, 0.35, 0, 2.69, 0.12, 2.15, wood)
    }
    b.oval(0.25, 0.7, depth + 0.24, 0.07, 0.07, 0.07, trim)
    if (!tower)
      for (const x of [-0.82, 0.82]) {
        box(x, h - 0.9, 1.08, 0.44, 0.63, 0.15, wood)
        box(x, h - 0.9, 1.17, 0.35, 0.51, 0.08, 0xffdb5e)
        box(x, h - 0.9, 1.22, 0.05, 0.55, 0.02, wood)
      }
    if (!tower)
      for (const s of [-1, 1]) {
        box(s * 0.76, 0.9, 1.063, 0.1, 2.05, 0.084, wood)
        box(s * 0.7, 1.8, 1.084, 1.15, 0.088, 0.07, wood, [0, 0, s * 0.38])
      }
    if (id === 'forge') {
      box(0.95, 1.98, -0.3, 0.62, 3.9, 0.6, stone)
      box(0.95, 3.95, -0.3, 0.7, 0.24, 0.7, wood)
    }
    if (tower) b.gem(0, h + 1.86, 0, 0.23, 0.54, 0.23, 0x49eaff, undefined, 0.98)
  }
  const group = new T.Group(),
    shape = rig.finish().parts[0].geometry
  const mat = surfaceMaterial('skin', { value: 0 }),
    shadow = contactShadow()
  shadow.scale.setScalar(id === 'plant' ? 0.7 : 2.6)
  group.add(new T.Mesh(shape, mat), shadow)
  return {
    group,
    dispose() {
      group.removeFromParent()
      shape.dispose()
      mat.dispose()
    },
  }
}
