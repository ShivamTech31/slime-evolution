import * as T from 'three'
import { rgb, mix, tint, polar, TAU } from './sceneryMesh.js'

export function gem(batch, x, y, z, h, r, dx, dz, violet, rng) {
  const rot = rng(0, TAU)
  const base = violet ? 0x391672 : 0x15296a
  const end = violet ? 0xf8d2ff : 0xc3ffff
  const hues = violet
    ? [0x845fff, 0x9941e4, 0xfca7ee, 0xbe88ff, 0x803dff, 0xe28afd]
    : [0x2fcde7, 0x36fff7, 0x2185fd, 0x4ccfff, 0x84fffb, 0x2bf0ff]
  const tip = [x + dx, y + h, z + dz]
  const point = (i, k, width) => polar(x + dx * k, y + h * k, z + dz * k, width * r, rot + (i * TAU) / 6)
  for (let j = 0; j < 6; j++) {
    const a = point(j, 0, 0.73),
      b = point(j + 1, 0, 0.73)
    const c = point(j + 1, 0.75, 1),
      d = point(j, 0.75, 1)
    const hue = hues[j]
    batch.quad(a, b, c, d, base, mix(base, hue, 0.08), hue, mix(hue, end, 0.24))
    batch.tri(d, c, tip, hue, mix(hue, end, 0.46), end)
    if (j % 2 === 0) {
      const u = point(j, 0.17, 0.81)
      const v = point(j + 0.08, 0.75, 1.016)
      const w = point(j, 0.75, 1.016)
      batch.tri(u, v, w, mix(base, hue, 0.27), end, end)
      batch.tri(v, w, tip, end)
    }
  }
}

export function mushrooms(batch, x, y, z, h, violet, rng) {
  const cap = violet ? 0xcf70f9 : 0x41dafe
  const top = violet ? 0xfdaeff : 0x7bffff
  const w = h * rng(0.45, 0.68),
    lean = rng(-0.13, 0.13) * h
  const cx = x + lean
  batch.column(
    [
      [x, y - 0.1, z, 0.17 * h, 0.17 * h, 0x294b89],
      [cx, y + h * 0.46, z, 0.086 * h, 0.086 * h, 0x86cde7],
      [cx, y + h * 0.68, z, 0.14 * h, 0.14 * h, 0xf5ffff],
    ],
    8,
  )
  batch.column(
    [
      [cx, y + 0.53 * h, z, 0.21 * w, 0.21 * w, 0x8caaf0],
      [cx, y + 0.55 * h, z, 0.94 * w, 0.94 * w, 0xecffff],
      [cx, y + 0.61 * h, z, w, w, top],
      [cx, y + 0.78 * h, z, 0.83 * w, 0.83 * w, cap],
      [cx, y + 0.93 * h, z, 0.51 * w, 0.51 * w, cap],
      [cx, y + 0.99 * h, z, w * 0.19, w * 0.19, top],
    ],
    10,
    0,
    0.14,
  )
  for (let i = 0; i < 7; i++) {
    const [sx, sy, sz] = polar(cx, y + h * 0.81, z, w * 0.71, (TAU * i) / 7)
    batch.lump(sx, sy, sz, h * 0.062, h * 0.064, h * 0.062, 0xeaffff)
  }
}

// Layered trunks, exposed roots and masses of leaves catching the sun.
export function tree(b, x, y, z, s, rng) {
  const bark = 0x704441
  const x1 = x + s * rng(-0.5, 0.5)
  b.column(
    [
      [x, y - 0.8 * s, z, 1.65 * s, 1.65 * s, 0x48303a],
      [x, y + 0.72 * s, z, 0.86 * s, 0.83 * s, 0x503636],
      [x1, y + 3 * s, z, 0.6 * s, 0.63 * s, bark],
      [x1, y + 6 * s, z, 0.39 * s, 0.39 * s, 0x8c6050],
      [x, y + 9 * s, z, 0.15 * s, 0.15 * s, 0x4c3335],
    ],
    9,
    rng(0, TAU),
    0.52,
  )
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7 + rng(-0.22, 0.22)
    const [tx, , tz] = polar(x, 0, z, s * rng(1.8, 2.8), a)
    b.column(
      [
        [tx, y - 0.3 * s, tz, 0.41 * s, 0.39 * s, 0x443135],
        [(x + tx) * 0.5, y + 0.39 * s, (z + tz) * 0.5, s * 0.44, s * 0.44, 0x754b41],
        [x, y + 1.87 * s, z, s * 0.51, s * 0.51, 0x63423d],
      ],
      5,
      a,
      0.32,
    )
    const [bx, , bz] = polar(x, 0, z, s * rng(1.9, 3.4), a + 0.43)
    const by = y + s * rng(5.6, 8.4)
    b.column(
      [
        [x1, y + s * rng(2.7, 4.7), z, 0.34 * s, 0.35 * s, bark],
        [(x1 + bx) * 0.5, by - 1.76 * s, (z + bz) * 0.5, 0.29 * s, 0.26 * s, 0x7e554b],
        [bx, by, bz, s * 0.12, s * 0.11, 0x52373d],
      ],
      6,
      a,
      0.38,
    )
    const tone = mix(0x146c55, 0x679e39, rng())
    b.lump(bx, by, bz, s * 2.61, s * 1.7, s * 2.48, tone, 0.18, 1, 0x88c63d)
    b.lump(bx * 1.016, by + s, bz, s * 1.97, s * 1.4, s * 1.89, 0x549136, 0.19, 0, 0xb3da4f)
  }
  b.lump(x, y + 9 * s, z, s * 3.2, s * 2.63, s * 3.2, 0x7eb933, 0.16, 1, 0xcde84b)
}

export function gateway(parent, b, ground, cave, clock, rng) {
  const z = cave ? -23 : 23
  const y = ground.height(0, z)
  const turquoise = cave ? 0x58ffff : 0xd0b4ff
  const stone = cave ? 0x487ab1 : 0x668899
  const edge = cave ? 0x91d8ee : 0xd4c899
  const center = y + 1.66
  const r = 2.64
  const xy = (a, rad, d) => [Math.cos(a) * rad, center + Math.sin(a) * rad, z + d]
  for (let j = 0; j < 13; j++) {
    const a = (Math.PI * j) / 13 + 0.009,
      c = a + Math.PI / 13 - 0.018
    const outer = j === 6 ? r + 0.63 : r + 0.26
    for (const sign of [-1, 1]) {
      const l = xy(a, r - 0.34, sign * 0.42),
        m = xy(c, r - 0.34, sign * 0.42)
      const n = xy(c, outer, sign * 0.42),
        o = xy(a, outer, sign * 0.42)
      b.quad(l, m, n, o, stone, stone, edge, edge)
      b.quad(
        xy(a, r - 0.27, sign * 0.43),
        xy(c, r - 0.27, sign * 0.43),
        xy(c, r - 0.21, sign * 0.43),
        xy(a, r - 0.21, sign * 0.43),
        turquoise,
      )
      b.quad(
        xy(a, outer - 0.11, sign * 0.43),
        xy(c, outer - 0.11, sign * 0.43),
        xy(c, outer - 0.05, sign * 0.43),
        xy(a, outer - 0.05, sign * 0.43),
        0xffc777,
      )
    }
    b.quad(
      xy(a, r - 0.34, -0.42),
      xy(a, r - 0.34, 0.42),
      xy(c, r - 0.34, 0.42),
      xy(c, r - 0.34, -0.42),
      turquoise,
    )
    b.quad(xy(a, outer, -0.42), xy(a, outer, 0.42), xy(c, outer, 0.42), xy(c, outer, -0.42), edge)
  }
  for (const k of [-1, 1]) {
    const x = k * r
    b.column(
      [
        [x, y - 0.45, z, 0.85, 0.91, 0x314460],
        [x, y + 0.53, z, 0.73, 0.76, stone],
        [x, y + 0.65, z, 0.77, 0.77, 0xffc47d],
        [x, y + 0.71, z, 0.52, 0.52, edge],
        [x, center - 0.21, z, 0.47, 0.47, stone],
        [x, center - 0.12, z, 0.66, 0.66, edge],
        [x, center, z, 0.62, 0.62, 0xffca85],
      ],
      8,
    )
    gem(b, k * 3.6, y - 0.4, z, 2.84, 0.56, k * 0.33, 0, !cave, rng)
    ground.shade(x, z, 1.36, 1.2)
  }
  ground.paint(0, z, 5, 3, cave ? [42, 216, 238] : [169, 119, 218], 0.78)
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { uTime: clock, dye: { value: rgb(cave ? 0x29dada : 0x9962ff) } },
    vertexShader: `varying vec2 tex;
      void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `varying vec2 tex; uniform float uTime; uniform vec3 dye;
      void main(){
        vec2 p=(tex-vec2(.5,.46))*2.0;
        float r=length(p);
        float arc=length(vec2(p.x, max(0.,p.y-.19)*1.21));
        if(arc>1.) discard;
        float phase=sin(20.*r-uTime*2.45+sin(7.*p.x+uTime)+sin(6.*p.y-uTime));
        float key=pow(arc,7.)+.075*phase+.22*pow(r,3.);
        gl_FragColor=vec4(mix(dye,vec3(.88,1.,1.),clamp(key,0.,1.)),.58+key*.45);
        #include <colorspace_fragment>
      }`,
  })
  const gate = new T.Mesh(new T.PlaneGeometry(4.72, 4.45), mat)
  gate.position.set(0, y + 1.87, z)
  parent.add(gate)
  for (const direction of [-1, 1]) {
    const d = z + direction * 0.53,
      top = center + 2.68
    b.quad([-0.48, top, d], [0, top + 0.65, d], [0.48, top, d], [0, top - 0.65, d], 0xffcf74)
    const z2 = d + direction * 0.02
    b.quad([-0.32, top, z2], [0, top + 0.45, z2], [0.32, top, z2], [0, top - 0.45, z2], turquoise)
    for (let j = 0; j < 4; j++) {
      const zz = z + 0.03 * direction
      const a = ((j + 0.5) * TAU) / 4,
        c = a + TAU / 4
      const tick = (a, w) => [Math.cos(a) * w, center + 0.22 + Math.sin(a) * w, zz]
      b.quad(tick(a, 0.74), tick(c, 0.74), tick(c, 0.69), tick(a, 0.69), 0xc7ffff)
    }
  }
}
