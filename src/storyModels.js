import * as T from 'three'
const sides = [-1, 1]
const bone = [0x253043, 0xc6c4ae],
  scales = [0x0c121b, 0x47627c]
export function gel(r, type) {
  const ball = new T.SphereGeometry(1, 64, 40),
    a = ball.attributes.position
  for (let i = 0; i < a.count; i++) {
    const y = a.getY(i),
      x = a.getX(i),
      z = a.getZ(i),
      t = 1 - 0.24 * y + 0.018 * Math.sin(x * 6 + y * 4 + z * 5)
    a.setXYZ(i, x * t * 0.89, Math.max(0.035, 0.34 + 0.72 * y), z * t * 0.88)
  }
  ball.computeVertexNormals()
  r.part('shell', [0, 0, 0], 'liquid').add(
    ball,
    [0, 0, 0],
    [1, 1, 1],
    { awakened: 0x8f59ff, magical: 0x28daca, elemental: 0xb063ff }[type] ?? 0x008aff,
  )
  const b = r.part('bubbles')
  for (let i = 0; i < 51; i++) {
    const y = 0.16 + ((i * 73) % 97) / 115,
      l = 0.19 + 0.48 * Math.cos(y * 1.5),
      w = 0.008 + (0.016 * (i % 5)) / 5
    b.oval(Math.sin(i * 6.81) * l, y, Math.cos(i * 6.81) * l, w, w, w, [0x003e82, 0xbdeeff], undefined, 0.41)
  }
  r.shadow = 1.12
}
function spines(b, p, h, s) {
  const [x, y, z] = p
  b.rod(p, [x + s * 0.24 * h, y + 0.47 * h, z - 0.36 * h], h * 0.15, 0.012, bone)
}
export function dragon(r, type) {
  const b = r.part('body'),
    lizard = type === 'lizard',
    skin = lizard ? [0x201d15, 0x786246] : scales
  r.shadow = 2.2
  b.oval(0, 1.25, -0.36, 1, 1.1, 1.93, skin)
  for (let i = 0; i < 22; i++) {
    const u = i / 22,
      y = 0.92 + 0.32 * Math.cos(u * 5),
      x = 1.95 * u * Math.sin(u * 4),
      z = -1.25 - u * 4
    b.oval(x, y, z, 0.65 * (1 - u), 0.68 * (1 - u), 0.58 * (1 - u) + 0.15, skin)
    spines(b, [x, y + 0.6 * (1 - u), z], 1 - u, 0)
  }
  for (const s of sides) {
    for (const n of sides) {
      const p = r.part('leg' + s + ',' + n, [0.7 * s, 1.35, n * 1.03 - 0.22])
      p.oval(0.18 * s, -0.28, 0, 0.44, 0.62, 0.46, skin)
      p.rod([0.25 * s, -0.35, 0], [0.48 * s, -1.18, 0.35], 0.32, 0.18, skin)
      p.oval(0.46 * s, -1.19, 0.5, 0.31, 0.19, 0.45, skin)
      for (let j = -1; j <= 1; j++)
        p.rod(
          [s * 0.46 + j * 0.18, -1.14, 0.68],
          [s * 0.46 + j * 0.25, -1.31, 1.19 - Math.abs(j) * 0.13],
          0.115,
          0.01,
          bone,
        )
    }
    if (lizard) continue
    const wing = r.part('wing' + s, [s * 0.75, 1.87, -0.22])
    const wrist = [s * 1.8, 2.36, -0.56],
      elbow = [s * 0.7, 0.63, -1.23]
    wing.rod([0, 0, 0], elbow, 0.25, 0.18, skin)
    wing.rod(elbow, wrist, 0.19, 0.09, skin)
    wing.rod(wrist, [s * 1.94, 2.9, -0.47], 0.11, 0.012, bone)
    let prev
    for (let j = 0; j < 6; j++) {
      const end = [s * (5.1 - j * 0.91), 1.47 - j * 0.49, -1.3 - j * 0.56]
      wing.rod(wrist, end, 0.092, 0.01, skin)
      if (prev) {
        const panel = new T.PlaneGeometry(1, 1, 10, 12),
          v = panel.attributes.position
        for (let i = 0; i < v.count; i++) {
          const u = v.getX(i) + 0.5,
            t = v.getY(i) + 0.5
          const q = wrist.map((a, k) => a * (1 - t) + t * (prev[k] * (1 - u) + end[k] * u))
          q[1] += 0.39 * t * t * t * Math.sin(u * Math.PI)
          q[2] -= 0.17 * t * Math.sin(u * Math.PI)
          v.setXYZ(i, ...q)
        }
        panel.computeVertexNormals()
        wing.add(panel, [0, 0, 0], [1, 1, 1], [0x09131f, 0x32516a])
      }
      prev = end
    }
  }
  const h = r.part('neck', [0, 1.43, 0.63])
  for (let j = 0; j < 11; j++) {
    const u = j / 10,
      y = u * (lizard ? 0.12 : 2.02),
      z = 0.23 + u * 1.5 - 0.31 * Math.sin(u * Math.PI),
      w = 0.73 - u * 0.31
    h.oval(0, y, z, w, w, w * 0.91, skin)
    for (const s of sides) spines(h, [s * w * 0.53, y + w * 0.65, z - w * 0.39], w * 1.65, s)
  }
  const y = lizard ? 0.16 : 2
  for (const s of sides) {
    for (let j = 0; j < 6; j++) {
      h.feather(
        [s * 0.36, y - 0.21 + j * 0.081, 2.33],
        [s * (0.87 + 0.035 * j), y - 0.31 + j * 0.157, 1.32],
        0.102,
        0.146,
        skin,
      )
      h.feather(
        [s * 0.18, y - 0.14, 3.05 - j * 0.106],
        [s * 0.408, y + 0.02 + j * 0.046, 2.76 - j * 0.121],
        0.067,
        0.071,
        skin,
      )
    }
    h.oval(s * 0.435, y, 2.525, 0.024, 0.052, 0.025, 0x080504)
    for (let j = 0; j < 9; j++) {
      const u = j / 9
      h.oval(
        s * (0.4 + 0.45 * u),
        y + 0.17 + 0.55 * u,
        1.79 - 0.81 * u,
        0.251 - u * 0.117,
        0.06,
        0.24 - u * 0.116,
        bone,
        [-0.76, 0, -0.43 * s],
      )
    }
  }
  h.oval(0, y, 1.93, 0.65, 0.52, 0.79, skin)
  h.oval(0, y - 0.23, 2.58, 0.45, 0.24, 0.67, skin)
  h.oval(0, y - 0.48, 2.52, 0.4, 0.12, 0.65, skin)
  for (const s of sides) {
    h.rod([s * 0.4, y + 0.17, 1.79], [s * 0.85, y + 0.72, 0.98], 0.235, 0.12, bone)
    h.rod([s * 0.85, y + 0.72, 0.98], [s * 1.01, y + 1.25, 0.55], 0.12, 0.005, bone)
    h.oval(0.393 * s, y, 2.42, 0.108, 0.065, 0.144, 0xffad37, [0, s * 0.42, s * 0.44], 1)
    h.feather([s * 0.16, y - 0.07, 2.69], [s * 0.83, y + 0.44, 1.63], 0.17, 0.17, skin)
    h.oval(s * 0.23, y - 0.14, 3.12, 0.08, 0.07, 0.115, 0x060810)
    for (let j = 0; j < 7; j++) {
      const x = s * (0.41 - j * j * 0.002),
        z = 2.37 + j * 0.102
      h.rod([x, y - 0.34, z], [x, y - 0.54 - (j % 3 === 0 ? 0.11 : 0), z + 0.02], 0.05, 0.003, bone)
      h.feather(
        [s * 0.46, y - 0.2 + j * 0.07, 2.24],
        [s * (0.74 + j * 0.05), y - 0.35 + 0.13 * j, 1.6 - j * 0.1],
        0.13,
        0.12,
        skin,
      )
    }
  }
}
export function crawler(r, type) {
  const b = r.part('body'),
    bug = type === 'centipede',
    c = bug ? [0x271713, 0x874630] : [0x080f14, 0x324850]
  for (let j = 0; j < 32; j++) {
    const u = j / 32,
      x = Math.sin(u * 9) * 0.41,
      y = 0.19 + (bug ? 0 : Math.max(0, 1 - 4 * u) * 1.1),
      z = 1.08 - u * 3,
      w = 0.21 * (1 - u * u)
    b.oval(x, y, z, w, w, w * 1.38, c)
    if (bug && j % 2 === 0)
      for (const s of sides) {
        const leg = r.part('scuttle' + s)
        leg.rod([x, y, z], [x + s * 0.39, y + 0.06, z - 0.07], 0.06, 0.035, bone)
        leg.rod([x + s * 0.39, y + 0.06, z - 0.07], [x + s * 0.51, 0, z + 0.15], 0.04, 0, bone)
      }
  }
  const y = bug ? 0.23 : 1.31
  b.oval(0, y, 1.22, 0.28, 0.19, 0.38, c)
  for (const s of sides) {
    b.oval(0.18 * s, y + 0.046, 1.43, 0.05, 0.037, 0.04, 0xffad23, undefined, 1)
    b.rod([s * 0.15, y - 0.07, 1.46], [s * 0.11, y - 0.27, 1.52], 0.043, 0.003, bone)
  }
}
// Continuous elliptical cross sections with a movable centre for jaw and waist.
function contour(part, rows, color, metal = 0) {
  const g = new T.LatheGeometry(
    rows.map(([y, x]) => new T.Vector2(x, y)),
    32,
  )
  const v = g.attributes.position
  for (let i = 0; i < v.count; i++) {
    const [, rx, rz, z = 0] = rows[i % rows.length]
    v.setZ(i, (v.getZ(i) * rz) / rx + z)
  }
  g.computeVertexNormals()
  part.add(g, [0, 0, 0], [1, 1, 1], color, undefined, -metal)
}
function drape(r, color) {
  const cape = r.part('cape', [0, 1.37, -0.16])
  const cloth = new T.PlaneGeometry(1, 1, 44, 19)
  const v = cloth.attributes.position
  for (let i = 0; i < v.count; i++) {
    const u = v.getX(i) * 2,
      t = 0.5 - v.getY(i),
      wave = Math.cos(15 * u + t * 1.8)
    v.setXYZ(
      i,
      u * (0.205 + t * 0.146),
      -t * (1.16 - 0.09 * u * u + 0.018 * wave),
      -0.25 * t + 0.043 * wave + 0.056 * u * u - 0.04,
    )
  }
  cloth.computeVertexNormals()
  cape.add(cloth, [0, 0, 0], [1, 1, 1], color)
  for (const i of [0, 1, 18, 19]) {
    const points = []
    for (let j = 0; j <= 44; j += 2) points.push(new T.Vector3().fromBufferAttribute(v, i * 45 + j).toArray())
    cape.line(points, 0.004, 0xa38755, -0.57)
  }
}
export function warrior(r, type) {
  const b = r.part('body'),
    orc = type === 'orc',
    hero = type === 'hero',
    blaze = type === 'inferno',
    knight = type === 'knight'
  const armor = blaze
    ? [0x490b00, 0xf64710]
    : orc
      ? [0x241915, 0x794331]
      : type === 'kijin'
        ? [0x260903, 0xa12619]
        : [0x070f1c, 0x365064]
  const skin = type === 'goblin' ? 0x7e8951 : orc ? 0x788164 : blaze ? 0xff7421 : knight ? 0x555963 : 0xd19e7c
  const metal = [0x253340, 0x9aabb2],
    hair = hero ? 0x6dbddc : 0x241b19
  const trim = hero || knight ? 0xc99c50 : 0x918473
  const plate = hero
    ? 0x2d485d
    : knight
      ? 0x89929b
      : type === 'kijin'
        ? 0x842e23
        : orc
          ? 0x6e4730
          : blaze
            ? 0xdc471e
            : 0x473d44
  contour(
    b,
    [
      [0.54, 0.287, 0.192],
      [0.77, 0.224, 0.153],
      [0.88, 0.194, 0.149],
      [1.04, 0.161, 0.114],
      [1.22, 0.226, 0.153],
      [1.33, 0.255, 0.139],
      [1.39, 0.21, 0.104],
      [1.416, 0.072, 0.072],
    ],
    plate,
    0.48,
  )
  for (let i = 0; i < 4; i++) {
    const y = 0.94 + i * 0.061,
      w = 0.18 + 0.011 * i
    contour(
      b,
      [
        [y, w, 0.14],
        [y + 0.055, w + 0.013, 0.154],
        [y + 0.062, w + 0.016, 0.154],
      ],
      plate,
      0.64,
    )
    contour(
      b,
      [
        [y, w + 0.004, 0.145],
        [y + 0.009, w + 0.007, 0.145],
      ],
      trim,
      0.9,
    )
  }
  contour(
    b,
    [
      [0.844, 0.212, 0.16],
      [0.924, 0.2, 0.157],
    ],
    0x482d20,
  )
  b.gem(0, 0.89, 0.164, 0.061, 0.049, 0.021, trim, undefined, -0.84)
  b.oval(0, 1.44, 0, 0.077, 0.128, 0.077, skin)
  for (const side of sides) {
    b.line(
      [
        [0, 1.11, 0.155],
        [side * 0.128, 1.19, 0.133],
        [side * 0.213, 1.357, 0.067],
      ],
      0.012,
      trim,
      -0.89,
    )
    b.line(
      [
        [side * 0.165, 0.9, 0.099],
        [side * 0.208, 0.712, 0.09],
        [side * 0.26, 0.542, 0.09],
      ],
      0.008,
      trim,
      -0.7,
    )
    for (let i = 1; i < 6; i++)
      b.oval(side * i * 0.033, 0.882, 0.162 - 0.0028 * i * i, 0.009, 0.009, 0.007, trim, undefined, -0.68)
  }
  if (hero || knight || type === 'demon') drape(r, hero ? [0x06111e, 0x254259] : [0x240909, 0x692932])
  for (let i = 0; i < 3; i++)
    b.oval(
      0,
      1.375 + i * 0.027,
      -0.027,
      0.195 - i * 0.023,
      0.055,
      0.171 - i * 0.014,
      hero ? 0x354a59 : plate,
      [0.1, 0, (i - 1) * 0.16],
    )
  contour(
    b,
    [
      [1.475, 0.018, 0.022, 0.091],
      [1.49, 0.066, 0.069, 0.058],
      [1.523, 0.098, 0.098, 0.029],
      [1.575, 0.114, 0.131, 0.007],
      [1.61, 0.116, 0.126],
      [1.645, 0.12, 0.137],
      [1.708, 0.113, 0.124],
      [1.756, 0.083, 0.092],
      [1.78, 0.011, 0.014],
    ],
    skin,
  )
  b.oval(0, 1.693, -0.035, 0.141, 0.122, 0.146, knight ? metal : hair, undefined, knight ? -0.8 : 0)
  if (knight) {
    contour(
      b,
      [
        [1.46, 0.076, 0.089, 0.035],
        [1.53, 0.13, 0.167],
        [1.61, 0.145, 0.163],
      ],
      0x7b8588,
      0.8,
    )
    contour(
      b,
      [
        [1.602, 0.143, 0.149],
        [1.638, 0.137, 0.155],
      ],
      0x08090b,
    )
    contour(
      b,
      [
        [1.637, 0.15, 0.174],
        [1.663, 0.15, 0.168],
        [1.745, 0.121, 0.129],
        [1.81, 0.026, 0.028],
      ],
      0xa4afb4,
      0.86,
    )
    for (let i = -3; i <= 3; i++)
      b.oval(i * 0.023, 1.563, 0.169 - i * i * 0.0025, 0.005, 0.029, 0.009, 0x101319)
    b.line(
      [
        [0, 1.602, 0.17],
        [0, 1.708, 0.154],
        [0, 1.815, 0],
        [0, 1.71, -0.163],
      ],
      0.013,
      trim,
      -0.8,
    )
  } else {
    b.feather([0, 1.563, 0.161], [0, 1.648, 0.127], 0.013, 0.013, skin)
    b.oval(0, 1.567, 0.148, 0.018, 0.011, 0.013, skin)
    b.line(
      [
        [-0.032, 1.535, 0.129],
        [0, 1.534, 0.138],
        [0.032, 1.535, 0.129],
      ],
      0.0038,
      0x78423b,
    )
    for (let i = 0; i < 43; i++) {
      const u = (i / 42) * Math.PI * 1.21 - 0.33,
        x = Math.cos(u),
        z = -Math.sin(u)
      const length = hero ? 0.47 + 0.16 * Math.sin(u) : 0.095
      const tone = new T.Color(hair).multiplyScalar(0.44 + 0.48 * (0.5 + 0.5 * Math.cos(i * 23))).getHex()
      const end = [0.187 * x, 1.612 - length + 0.041 * Math.sin(i * 3.8), z * (0.164 + length * 0.27) - 0.035]
      b.line(
        [
          [0.056 * x, 1.79, 0.058 * z],
          [0.125 * x, 1.726, 0.133 * z - 0.018],
          [0.14 * x, 1.616, 0.156 * z - 0.027],
          end,
        ],
        0.013,
        tone,
      )
      b.feather(end, [end[0] * 1.12, end[1] - 0.12, end[2] - 0.023], 0.016, 0.011, tone)
    }
    for (let j = -4; j <= 4; j++)
      b.feather(
        [j * 0.014, 1.794, 0.006],
        [j * 0.027 + 0.017, 1.65 + 0.027 * Math.cos(j * 3), 0.147 - 0.003 * j * j],
        0.025,
        0.018,
        hair,
      )
  }
  for (const s of sides) {
    if (!knight) {
      b.oval(0.048 * s, 1.608, 0.117, 0.027, 0.009, 0.008, 0xc7af98, [0, 0.37 * s, 0.09 * s])
      b.oval(0.046 * s, 1.607, 0.124, 0.008, 0.008, 0.005, hero ? 0xe8af40 : 0x442818)
      b.oval(0.046 * s, 1.607, 0.128, 0.004, 0.006, 0.002, 0x090609)
      b.oval(0.05 * s, 1.633, 0.126, 0.036, 0.005, 0.005, 0x382722, [0, 0.38 * s, 0.16 * s])
      b.oval(0.114 * s, 1.587, -0.005, 0.019, 0.037, 0.021, skin)
      if (type === 'goblin' || type === 'fairy')
        b.feather([0.097 * s, 1.57, 0.001], [s * 0.254, 1.69, -0.042], 0.039, 0.024, skin)
    }
    if (['demon', 'inferno', 'kijin'].includes(type))
      b.rod([s * 0.1, 1.8, 0], [s * 0.24, 2.12, -0.09], 0.062, 0, bone)
    if (orc) b.rod([s * 0.1, 1.53, 0.13], [s * 0.13, 1.65, 0.23], 0.04, 0, bone)
    const thigh = r.part('leg' + s + ',1', [0.113 * s, 0.83, 0])
    thigh.rod([0, 0, 0], [0, -0.39, 0], 0.111, 0.076, armor)
    const leg = r.part('shin' + s, [0.113 * s, 0.44, 0])
    leg.rod([0, 0, 0], [0, -0.37, 0], 0.087, 0.058, 0x201813)
    leg.oval(0, -0.128, -0.01, 0.088, 0.135, 0.097, 0x2d221d)
    leg.oval(0, -0.36, 0.054, 0.083, 0.071, 0.151, 0x201811)
    leg.oval(0, -0.399, 0.057, 0.087, 0.034, 0.157, 0x100d0b)
    leg.feather([0, -0.019, 0.074], [0, -0.336, 0.062], 0.066, 0.037, plate, -0.75)
    const arm = r.part('arm' + s, [0.235 * s, 1.33, 0])
    for (let j = 0; j < 3; j++) {
      const y = 0.037 - j * 0.056
      arm.oval(
        s * j * 0.014,
        y,
        0,
        0.122 - j * 0.006,
        0.078,
        0.134 - j * 0.006,
        j === 0 ? plate : 0x58636c,
        undefined,
        -0.81,
      )
      arm.oval(
        s * j * 0.014,
        y - 0.024,
        0,
        0.119 - j * 0.006,
        0.017,
        0.131 - j * 0.006,
        trim,
        undefined,
        -0.91,
      )
      arm.oval(s * 0.043, y, 0.125 - j * 0.006, 0.011, 0.011, 0.01, trim, undefined, -0.78)
    }
    arm.rod([0, 0, 0], [0.08 * s, -0.55, 0.18], 0.108, 0.072, armor)
    for (let i = 0; i < 4; i++) {
      const y = -0.29 - i * 0.06
      arm.rod(
        [0.064 * s, y, 0.11 + i * 0.017],
        [0.068 * s, y - 0.063, 0.128 + i * 0.017],
        0.107,
        0.09,
        i === 3 ? trim : metal,
        -0.75,
      )
    }
    leg.oval(0, 0, 0.068, 0.085, 0.091, 0.055, metal, undefined, -0.65)
    leg.rod([0, -0.094, 0], [0, -0.113, 0], 0.101, 0.098, trim, -0.82)
    arm.oval(0.08 * s, -0.56, 0.18, 0.061, 0.074, 0.072, 0x36251b)
    for (let i = 0; i < 4; i++) arm.oval(0.067 * s, -0.536 - 0.021 * i, 0.207, 0.055, 0.017, 0.045, 0x4d382a)
    arm.oval(0.041 * s, -0.533, 0.193, 0.024, 0.044, 0.025, 0x2f231a)
    if (s === 1 && type !== 'fairy') {
      arm.rod([0.073, -0.52, 0.043], [0.09, -0.603, 0.323], 0.022, 0.024, 0x533622)
      arm.rod([0, -0.49, 0.31], [0.2, -0.71, 0.31], 0.029, 0.03, 0xcf9c52)
      arm.feather([0.08, -0.62, 0.23], [0.16, -0.92, 1.28], 0.042, 0.019, 0xabbac8, -0.83)
    }
    if (type === 'fairy') {
      const wing = r.part('wing' + s, [s * 0.13, 1.28, -0.162], 'wing')
      wing.feather([0, 0, 0], [0.78 * s, 0.55, -0.31], 0.168, 0.039, 0x9df9da, 0.58)
      wing.feather([0, 0, 0], [0.59 * s, -0.33, -0.24], 0.125, 0.034, 0x76beeb, 0.58)
    }
    if (blaze)
      for (let j = 0; j < 21; j++)
        b.feather(
          [s * 0.29, 0.7 + j * 0.034, 0.12 * Math.sin(j)],
          [s * (0.3 + 0.16 * Math.sin(j)), 1.2 + j * 0.047, -0.3],
          0.055,
          0.07,
          0xff6720,
          1,
        )
  }
}
