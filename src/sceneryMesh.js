import { detail } from './surfaces.js'
import * as T from 'three'

export const TAU = Math.PI * 2
export const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(x, hi))
export function rng(seed) {
  return (min = 0, max = 1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return min + ((max - min) * seed) / 4294967296
  }
}

const palette = new Map()
export function rgb(value) {
  if (value.isColor) return value
  if (!palette.has(value)) palette.set(value, new T.Color(value))
  return palette.get(value)
}
export const tint = (value, v) => rgb(value).clone().multiplyScalar(v)
export const mix = (a, b, k) => rgb(a).clone().lerp(rgb(b), k)
export const polar = (x, y, z, r, a) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r]

// Bake small objects into spatial batches. Pigment and lighting share a single
// linear RGB attribute; the moving plants also get a bending weight.
export class Batch {
  constructor() {
    this.p = []
    this.c = []
    this.i = []
    this.w = []
  }
  vertex(p, color, wind = 0) {
    const { r, g, b } = rgb(color)
    this.p.push(...p)
    this.c.push(r, g, b)
    this.w.push(wind)
    return this.w.length - 1
  }
  face(a, b, c, d) {
    this.i.push(a, b, c)
    if (d !== undefined) this.i.push(a, c, d)
  }
  tri(a, b, c, ca, cb = ca, cc = ca) {
    this.face(this.vertex(a, ca), this.vertex(b, cb), this.vertex(c, cc))
  }
  quad(a, b, c, d, ca, cb = ca, cc = cb, cd = cc) {
    this.face(this.vertex(a, ca), this.vertex(b, cb), this.vertex(c, cc), this.vertex(d, cd))
  }
  /**
   * Join a sequence of rings. Each layer contains x,y,z, width radius,
   * depth radius, and a pigment. The light and dark sides share a seam.
   */
  column(rings, sides, rotation = 0, contrast = 0.3) {
    const rows = rings.map(([x, y, z, r, s, c]) => {
      const ids = []
      for (let i = 0; i < sides; ++i) {
        const a = (i * TAU) / sides + rotation
        ids.push(
          this.vertex(
            [x + r * Math.cos(a), y, z + s * Math.sin(a)],
            tint(c, 1 + contrast * Math.sin(a + 2.15)),
          ),
        )
      }
      return ids
    })
    for (let k = 1; k < rows.length; k++) {
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides
        this.face(rows[k - 1][i], rows[k - 1][j], rows[k][j], rows[k][i])
      }
    }
    const last = rows[rows.length - 1]
    for (let i = 2; i < sides; i++) this.face(last[0], last[i - 1], last[i])
  }
  // Faceted ellipsoids with a directional key and bounced light.
  lump(x, y, z, w, h, d, color, variation = 0, detail = 0, topColor) {
    const mesh = shapes[detail]
    const positions = mesh.attributes.position.array
    for (let i = 0; i < positions.length; i += 9) {
      const verts = []
      let lx = 0,
        ly = 0,
        lz = 0
      for (let j = i; j < i + 9; j += 3) {
        const a = positions[j],
          b = positions[j + 1],
          c = positions[j + 2]
        const r = 1 + variation * Math.sin(a * 7 + b * 9 + c * 5 + x + z)
        verts.push([x + a * w * r, y + b * h * r, z + c * d * r])
        lx += a
        ly += b
        lz += c
      }
      const base = topColor && ly > 1.5 ? topColor : color
      const lit = tint(base, clamp(0.81 + ly * 0.14 - lx * 0.09 + lz * 0.035, 0.38, 1.35))
      this.tri(verts[0], verts[1], verts[2], lit)
    }
  }
  addTo(parent, material) {
    if (!this.i.length) return
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.c, 3))
    geo.setAttribute('bend', new T.Float32BufferAttribute(this.w, 1))
    geo.setIndex(this.i)
    geo.computeBoundingSphere()
    const mesh = new T.Mesh(geo, material)
    parent.add(mesh)
    this.p.length = this.i.length = this.w.length = this.c.length = 0
    return mesh
  }
}
const shapes = [new T.IcosahedronGeometry(1), new T.IcosahedronGeometry(1, 1)]

export function sceneryMaterial(clock, wind, cutaway) {
  const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  mat.customProgramCacheKey = () => 'scenery' + wind + cutaway
  mat.onBeforeCompile = (shader) => {
    detail(shader, wind)
    shader.uniforms.uTime = clock
    if (wind) {
      shader.vertexShader =
        'uniform float uTime; attribute float bend;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          transformed.x += bend * (sin(position.x*.68 + position.z*1.5 + uTime*2.1)
                             + .53 * sin(position.z*2.9 - uTime*1.7));
        `,
        )
    }
    if (cutaway) {
      // A soft, dithered cutout in the line of sight prevents the orbit
      // camera from being trapped inside a tree, column or arch.
      shader.vertexShader =
        'varying vec3 vEye;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvEye = mvPosition.xyz;',
        )
      shader.fragmentShader =
        'varying vec3 vEye;\n' +
        shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
          float d = -vEye.z;
          if(d < 6.2) {
            float edge = max((d-5.4)*1.25, (length(vEye.xy * vec2(.82,1.0)) - (1.19 + (6.2-d)*.14))*3.5);
            if(edge < fract(dot(gl_FragCoord.xy,vec2(.75487766,.56984029)))) discard;
          }
        `,
        )
    }
  }
  return mat
}
