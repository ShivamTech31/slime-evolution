import { terrain } from './surfaces.js'
import * as T from 'three'
import { clamp, mix, tint, rgb, TAU } from './sceneryMesh.js'

const span = 74
const size = 768
const scale = size / span
const curve = (z) => Math.sin(z * 0.29) * 1.2 + Math.cos(z * 0.45) * 0.43
const path = (x, z) => {
  const main = Math.abs(x - curve(z)) - 1.76 - 0.39 * Math.sin(z * 0.59)
  const fork = Math.abs(z - 3.6 - x * 0.45 - 1.5 * Math.cos(x * 0.35)) - 1.1
  return Math.min(main, fork)
}

// A world-space atlas stores the terrain's painted colors, contact shadows
// and light spilled onto the ground by mushrooms and gems.
export function paintGround(parent, cave, rng, low) {
  const atlas = new Uint8Array(size * size * 4)
  const lookup = Array.from({ length: 256 }, () => rng(-1, 1))
  const sample = (i, j) => lookup[(i * 191 + j * 59) & 255]
  function noise(x, z) {
    const a = Math.floor(x),
      b = Math.floor(z),
      u = x - a,
      v = z - b
    return (
      (1 - v) * ((1 - u) * sample(a, b) + u * sample(a + 1, b)) +
      v * ((1 - u) * sample(a, b + 1) + u * sample(a + 1, b + 1))
    )
  }
  function height(x, z) {
    const h =
      Math.sin(x * 0.49 + z * 0.17) * 0.17 +
      Math.cos(0.49 * z) * 0.13 +
      Math.cos(0.23 * x + 0.14 * z) * 0.26 +
      Math.sin(0.92 * x - 0.76 * z) * 0.043
    if (cave) return h
    const factor = clamp(Math.max(Math.abs(x) - 10, 4 - z, z - 18) * 0.25)
    return h * factor
  }
  const grass = cave ? [24, 37, 48] : [103, 164, 72]
  const meadow = cave ? [65, 82, 89] : [132, 151, 94]
  const pathA = cave ? [38, 44, 50] : [188, 132, 90]
  const pathB = cave ? [105, 122, 132] : [191, 167, 118]
  for (let j = 0; j < size; j++) {
    const z = (j + 0.5) / scale - span / 2
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5) / scale - span / 2
      const broad = noise(x * 0.22, z * 0.24)
      const medium = noise(x * 1.24, z * 1.37)
      const fine = noise(x * 4, z * 4)
      const light = clamp(0.52 + broad * 0.48 + medium * 0.27 + fine * 0.115)
      const streak = path(x, z) + broad * 0.39 + medium * 0.44 + fine * 0.27
      const t = clamp(0.47 - streak * 1.5)
      const shadow = 0.99 + rng(-0.035, 0.035) - 0.22 * clamp((Math.hypot(x, z) - 20) * 0.13)
      const at = (i + j * size) * 4
      for (let k = 0; k < 3; k++) {
        const wild = grass[k] + (meadow[k] - grass[k]) * light
        const road = pathA[k] + (pathB[k] - pathA[k]) * (0.33 * clamp(-streak * 0.81) + light * 0.72)
        atlas[at + k] = Math.min(255, shadow * (wild + (road - wild) * t))
      }
      atlas[at + 3] = 255
    }
  }
  function paint(x, z, w, d, color, alpha) {
    const cx = (x + span / 2) * scale,
      cz = (z + span / 2) * scale
    const rx = w * scale,
      rz = d * scale
    for (let j = Math.max(0, Math.floor(cz - rz)); j < Math.min(size, cz + rz); j++) {
      const dz = ((j + 0.5 - cz) / rz) ** 2
      for (let i = Math.max(0, Math.floor(cx - rx)); i < Math.min(size, cx + rx); i++) {
        const v = 1 - dz - ((i + 0.5 - cx) / rx) ** 2
        if (v <= 0) continue
        const at = (i + j * size) * 4
        const a = v * v * alpha
        for (let k = 0; k < 3; k++) atlas[at + k] += (color[k] - atlas[at + k]) * a
      }
    }
  }
  const shade = (x, z, w, d = w, strength = 0.68) =>
    paint(x, z, w, d, cave ? [13, 24, 72] : [21, 59, 67], strength)
  const meshGeo = new T.PlaneGeometry(span, span, 112, 112)
  meshGeo.rotateX(-Math.PI / 2)
  const positions = meshGeo.attributes.position
  for (let i = 0; i < positions.count; i++) {
    positions.setY(i, height(positions.getX(i), positions.getZ(i)))
    meshGeo.attributes.uv.setY(i, positions.getZ(i) / span + 0.5)
  }
  meshGeo.computeVertexNormals()
  const map = new T.DataTexture(atlas, size, size)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipMapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  const mat = terrain(map, cave, low)
  const floor = new T.Mesh(meshGeo, mat)
  floor.receiveShadow = true
  parent.add(floor)
  return { height, shade, paint, path }
}

function flower(batch, x, y, z, h, shade, rng) {
  const tx = x + rng(-0.12, 0.12),
    tz = z + rng(-0.12, 0.12)
  const top = y + h,
    r = h * rng(0.2, 0.3),
    rot = rng(0, TAU)
  batch.tri([x - 0.02, y - 0.03, z], [x + 0.02, y - 0.03, z], [tx, top, tz], 0x16424e, 0x16424e, 0x7affb0)
  const mid = batch.vertex([tx, top, tz], 0xffd361, 0.022)
  const petal = rgb(shade)
  for (let j = 0; j < 5; j++) {
    const a = rot + (TAU * j) / 5
    const p = batch.vertex(
      [
        tx + r * Math.cos(a - 0.44),
        top + r * (0.31 + Math.cos(a - 0.44) * 0.36),
        tz + r * Math.sin(a - 0.44),
      ],
      petal,
      0.022,
    )
    const q = batch.vertex(
      [
        tx + r * Math.cos(a + 0.44),
        top + r * (0.31 + Math.cos(a + 0.44) * 0.36),
        tz + r * Math.sin(a + 0.44),
      ],
      petal,
      0.022,
    )
    batch.face(mid, p, q)
  }
}

export function grasslands(cave, ground, rng, foliage, low) {
  const { height, path, shade } = ground
  const blades = cave
    ? [0x47d8c5, 0x42aed0, 0x6ee0dc, 0x7fe697, 0x7f95ef]
    : [0xacea3d, 0xccde52, 0x76bf46, 0xe1f971, 0x9ddf6d]
  const flowers = cave
    ? [0xfabaff, 0xffeba7, 0x7cffff, 0xc1bcff, 0xfbfcff]
    : [0xffffff, 0xffac5a, 0xff84b4, 0x99bcff, 0xfdfabb]
  const bottom = cave ? 0x185469 : 0x448344
  for (let i = 0; i < (low ? 2200 : cave ? 5600 : 13300); i++) {
    const x = rng(-28, 28),
      z = rng(-28, 28)
    if (x * x + z * z > 28 * 28) continue
    const edge = path(x, z)
    if (edge < rng(-0.48, 0.45) && rng() > 0.028) continue
    const town = !cave && Math.abs(x) < 10 && z > 4 && z < 18
    if (town && rng() > 0.24) continue
    const y = height(x, z) - 0.026
    const h = rng(0.15, 0.5) * (cave ? 0.64 : 1) * (town ? 0.45 : 1) * (edge < -0.33 ? 0.38 : 1)
    const batch = foliage(x, z)
    const color = tint(blades[Math.floor(rng(0, blades.length))], rng(0.68, 1.12))
    const w = h * 0.15
    const root = mix(bottom, color, 0.12)
    if (h > 0.34) shade(x, z, h * 1.22, h * 0.92, 0.25)
    for (let j = 0; j < 4; j++) {
      const a = rng(0, TAU),
        dx = Math.cos(a),
        dz = Math.sin(a)
      const r = rng(0, 0.21),
        xx = x + dx * r,
        zz = z + dz * r
      const rise = h * rng(0.5, 1.1)
      const lean = rise * rng(0.19, 0.71)
      const start = batch.vertex([xx - w * dz, y, zz + w * dx], root)
      const end = batch.vertex([xx + w * dz, y, zz - w * dx], root)
      const tip = batch.vertex([xx + lean * dx, y + rise, zz + lean * dz], color, rise * 0.098)
      batch.face(start, end, tip)
    }
    if (i < (cave ? 30 : 440) && !town && edge > 0.18) {
      const petal = flowers[Math.floor(rng(0, flowers.length))]
      for (let j = 0; j < 6; j++) {
        const xx = x + rng(-0.58, 0.58),
          zz = z + rng(-0.48, 0.48)
        flower(batch, xx, height(xx, zz), zz, rng(0.29, 0.56), petal, rng)
      }
    }
  }
  // Flecks on the trail and a few larger flush slabs.
  for (let i = 0; i < 4000; i++) {
    const x = rng(-26, 26),
      z = rng(-26, 26)
    if (x * x + z * z > 700 || path(x, z) > 0) continue
    const w = rng(0.04, 0.17) * (rng() < 0.13 ? 2.7 : 1)
    const y = height(x, z) + 0.018
    const c = tint(cave ? 0x849db6 : 0xe4bf89, rng(0.57, 1.36))
    const b = foliage(x, z)
    if (w > 0.22) {
      b.lump(x, y - 0.026, z, w, w * 0.23, w * 0.71, c, 0.14)
      shade(x, z, w * 1.44, w * 1.1, 0.38)
    } else
      b.quad([x - w, y, z], [x, y, z + w * 0.6], [x + w, y, z + w * 0.1], [x + w * 0.24, y, z - 0.54 * w], c)
  }
}
