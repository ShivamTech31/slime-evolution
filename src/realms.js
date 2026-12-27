import * as T from 'three'
import { slate } from './surfaces.js'
import { rng } from './sceneryMesh.js'
// Solid walls, ruins, celestial observatories and mountain passes use local
// metre coordinates so the same movement simulation works in every realm.
const palettes = {
  Dwargon: [0x271a16, 0xff9a48, 0x625045, 'keep'],
  'Obsidian Hall': [0x200e1c, 0xf34c41, 0x342c38, 'court'],
  Falmuth: [0x677b85, 0xffd790, 0x917969, 'keep'],
  'Spirit Sanctum': [0x0c3434, 0x7affc6, 0x427177, 'orbit'],
  'Time Rift': [0x151631, 0x87cdff, 0x434269, 'orbit'],
  'Ancient Ruins': [0x433322, 0xffcb79, 0x866851, 'ruin'],
  Labyrinth: [0x0e2435, 0x61eaff, 0x384451, 'ruin'],
  'Sunken Archive': [0x102836, 0x39ffff, 0x36536a, 'ruin'],
  'Iron Empire': [0x3b2921, 0xffbe67, 0x5f5241, 'keep'],
  'Ash March': [0x371711, 0xff4915, 0x532c25, 'court'],
  Underworld: [0x250f1d, 0xff285e, 0x412132, 'court'],
  Starfall: [0x0c0c21, 0xc9a9ff, 0x514d71, 'orbit'],
  'Outer worlds': [0x041321, 0x81fbff, 0x314a55, 'orbit'],
  'Frost Range': [0x91aabc, 0xcfecff, 0x92a8b4, 'ice'],
}
export function realm(scene, room, low) {
  const palette = palettes[room]
  if (!palette) return null
  const [sky, glow, stone, kind] = palette
  const random = rng([...room].reduce((v, c) => (31 * v + c.charCodeAt(0)) | 0, 9))
  const root = new T.Group(),
    obstacles = [],
    rotors = []
  scene.add(root)
  scene.background = new T.Color(sky)
  scene.fog = new T.FogExp2(sky, 0.032)
  const isIce = kind === 'ice',
    orbit = kind === 'orbit',
    castle = kind === 'keep'
  const lit = new T.MeshStandardMaterial({ color: stone, roughness: 0.54, metalness: 0.18 })
  const gold = new T.MeshStandardMaterial({ color: 0xc7a15d, roughness: 0.33, metalness: 0.6 })
  const fire = new T.MeshBasicMaterial({ color: glow })
  const floor = new T.MeshStandardMaterial({
    color: stone,
    map: slate,
    roughness: isIce ? 0.17 : 0.37,
    bumpMap: low ? null : slate,
    bumpScale: 0.095,
  })
  function mesh(geo, mat, x, y, z) {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    root.add(m)
    return m
  }
  const ground = mesh(new T.PlaneGeometry(65, 65), floor, 0, 0, 0)
  ground.receiveShadow = true
  ground.rotation.x = -Math.PI / 2
  lit.onBeforeCompile = (s) => {
    s.uniforms.cliff = { value: slate }
    s.vertexShader =
      'varying vec3 cliffPos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ncliffPos=(instanceMatrix*vec4(position,1.)).xyz;',
      )
    s.fragmentShader =
      'uniform sampler2D cliff; varying vec3 cliffPos;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        'float rock=texture2D(cliff,(cliffPos.xz+cliffPos.y*vec2(.51,.85))*.24).r;diffuseColor.rgb*=.18+1.5*rock*rock;',
      )
  }
  const sets = new Map()
  function part(id, mat, x, y, z, w, h, d, rot = 0) {
    if (!sets.has(id)) sets.set(id, { mat, rows: [] })
    const transform = new T.Matrix4()
      .makeRotationY(rot)
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z)
    sets.get(id).rows.push(transform)
  }
  function pillar(x, z, h, r) {
    part('column', lit, x, h * 0.5, z, r, h, r)
    for (const y of [0.21, h - 0.18]) part('band', gold, x, y, z, r * 1.23, 0.34, r * 1.23)
    for (const y of [0.51, h - 0.54]) part('flame', fire, x, y, z, r * 1.06, 0.07, r * 1.06)
    if (Math.hypot(x, z) < 25) obstacles.push({ x, z, r: r * 1.18 })
  }
  for (let i = 0; i < 56; i++) {
    const a = (Math.PI * i) / 28,
      d = random(28, 33),
      x = Math.sin(a) * d,
      z = Math.cos(a) * d
    const h = random(5, 15)
    if (isIce) {
      part('peak', lit, x, h * 0.5, z, random(4, 8), h, random(4, 8), a)
      part('snow', lit, x, h * 0.8, z, 2, h * 0.47, 2, a)
    } else if (!orbit) {
      part('wall', lit, x, h * 0.5 - 1, z, 5, h + 2, 5, a)
      if (castle) {
        for (let j = 0; j < 3; j++) part('wall', lit, x + j * 1.5 - 1.5, h + 1, z, 0.72, 1, 0.74)
      }
      for (let k = 0; k < 3; k++)
        part(
          'window',
          fire,
          x - 2.53 * Math.sin(a),
          h * 0.4 + k * 1.25,
          z - 2.53 * Math.cos(a),
          0.29,
          0.74,
          0.08,
          a,
        )
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const z = i * 5 - 20,
        x = s * (kind === 'ruin' ? random(6.5, 10) : 8)
      const h = kind === 'ruin' ? random(2, 9) : orbit ? 4 : isIce ? random(2, 7) : 9
      if (isIce) {
        part('peak', lit, x, h * 0.5, z, 1.4, h, 1.4)
        obstacles.push({ x, z, r: 1.2 })
      } else {
        pillar(x, z, h, 0.74)
        if (castle && i < 8) part('wall', lit, x, h - 0.15, z + 2.5, 1.4, 0.91, 5.1)
        if (kind === 'court') part('peak', gold, x, h + 1, z, 0.83, 2, 0.83)
      }
    }
    part('rail', gold, s * 4, 0.014, 0, 0.055, 0.03, 50)
    for (let j = 0; j < 45; j++) part('rune', fire, s * 4.18, 0.022, j * 1.08 - 24, 0.17, 0.035, 0.17, 0.785)
  }
  if (orbit || kind === 'court') {
    for (let i = 0; i < 4; i++) {
      const r = 4 + i * 0.78
      const hoop = mesh(new T.TorusGeometry(r, i % 2 ? 0.052 : 0.11, 8, 96), i % 2 ? gold : fire, 0, 6, -21)
      rotors.push(hoop)
    }
    const globe = mesh(
      new T.IcosahedronGeometry(2.47, 3),
      new T.MeshStandardMaterial({
        color: sky,
        emissive: glow,
        emissiveIntensity: 0.27,
        roughness: 0.21,
        metalness: 0.6,
      }),
      0,
      6,
      -21,
    )
    rotors.push(globe)
  }
  if (castle) {
    for (const s of [-1, 1]) {
      pillar(s * 5, -20, 13, 2.2)
      part('peak', lit, s * 5, 16, -20, 3, 6, 3)
      part('wall', lit, s * 10, 3, -20, 9, 6, 2)
    }
    part('wall', lit, 0, 8, -20, 10, 3, 2)
    for (let i = -3; i <= 3; i++) part('rail', gold, i * 0.82, 3, -20, 0.14, 7, 0.14)
  }
  for (const [id, { mat, rows }] of sets) {
    const geo = ['peak', 'snow'].includes(id)
      ? new T.ConeGeometry(1, 1, 8)
      : ['column', 'band', 'flame'].includes(id)
        ? new T.CylinderGeometry(0.9, 1, 1, 12)
        : new T.BoxGeometry()
    if (isIce && ['peak', 'snow'].includes(id)) {
      const shape = new T.ConeGeometry(1, 1, 22, 15)
      const xyz = shape.attributes.position
      for (let v = 0; v < xyz.count; v++) {
        const x = xyz.getX(v),
          y = xyz.getY(v),
          z = xyz.getZ(v)
        const k = 1 + 0.27 * Math.sin(9 * x + 5 * z + 6 * y) + 0.16 * Math.sin(z * 21 + 7 * x + 13 * y)
        xyz.setXYZ(v, x * k + 0.15 * (y + 0.5), y + 0.08 * Math.cos(16 * x + 4 * z), z * k)
      }
      shape.computeVertexNormals()
      geo.copy(shape)
      shape.dispose()
    }
    const obj = new T.InstancedMesh(geo, mat, rows.length)
    rows.forEach((matrix, i) => obj.setMatrixAt(i, matrix))
    root.add(obj)
  }
  const stars = new T.BufferGeometry(),
    pos = []
  for (let i = 0; i < 1800; i++) pos.push(random(-32, 32), random(0, 25), random(-32, 32))
  stars.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  const flecks = new T.Points(
    stars,
    new T.PointsMaterial({ size: isIce ? 0.09 : 0.046, color: glow, transparent: true, opacity: 0.86 }),
  )
  root.add(flecks)
  const sun = new T.DirectionalLight(0xffefdc, 2.1)
  sun.position.set(-11, 19, 4)
  root.add(sun, new T.HemisphereLight(0xcfe4ff, sky, 1.55))
  for (const s of [-1, 1]) {
    const light = new T.PointLight(glow, 118, 21)
    light.position.set(s * 5, 3, -11 * s)
    root.add(light)
  }
  return {
    obstacles,
    height: () => 0,
    update(t) {
      rotors.forEach((o, i) => {
        o.rotation.y = t * 0.19 + i * 0.62
        o.rotation.x = Math.sin(t * 0.27 + i) * 0.84
      })
      flecks.rotation.y = t * 0.024
      flecks.position.y = Math.sin(t * 0.5) * 0.8
    },
    dispose() {
      const mats = new Set()
      root.traverse((o) => {
        o.geometry?.dispose()
        if (o.isInstancedMesh) o.dispose()
        if (o.material) mats.add(o.material)
      })
      mats.forEach((m) => m.dispose())
      root.removeFromParent()
      scene.fog = null
      scene.background = null
    },
  }
}
