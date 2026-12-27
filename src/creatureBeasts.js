import * as T from 'three'

const sides = [-1, 1]
const midnight = 0x261934
const sun = [0xe7851c, 0xffec56]
const pink = 0xff7898
const ivory = 0xfff3da
const pale = [0xa3d9da, 0xfffcf0]

function shinyEye(part, x, y, z, r, color = midnight, tilt = 0) {
  part.oval(x, y, z, r, r * 1.22, r * 0.59, color, [0, 0, tilt])
  part.oval(x - r * 0.26, y + r * 0.36, z + r * 0.5, r * 0.3, r * 0.32, r * 0.15, 0xffffff, undefined, 0.74)
}

function insectWings(rig, x, y, z, petal = false) {
  for (const s of sides) {
    const wing = rig.part('wing' + s, [s * x, y, z], 'wing')
    for (const i of [0, 1]) {
      const tip = [s * (i ? 0.595 : 0.83), i ? -0.2 : 0.46, i ? -0.47 : -0.23]
      const mid = [tip[0] * 0.57, tip[1] * 0.61, tip[2] * 0.5]
      wing.feather(tip, [0, 0, 0], 0.194, 0.054, petal ? [0xffc6fc, 0x6dfcdf] : [0xf4f5ff, 0x72c8ff], 0.17)
      wing.line([[0, 0, 0.015], mid, [tip[0] * 0.96, tip[1] * 0.96, tip[2]]], 0.015, 0xeeffff, 0.72)
    }
  }
}

export function buildBee(rig) {
  rig.shadow = 0.554
  const b = rig.part('body')
  b.oval(0, 0.962, -0.112, 0.397, 0.389, 0.525, midnight)
  b.oval(0, 0.953, -0.373, 0.341, 0.332, 0.205, sun)
  b.oval(0, 0.979, -0.088, 0.411, 0.392, 0.137, sun)
  b.rod([0, 0.91, -0.512], [0, 0.852, -0.88], 0.132, 0.006, midnight)
  b.oval(0, 1.041, 0.276, 0.373, 0.345, 0.327, sun)
  for (const s of sides) {
    shinyEye(b, s * 0.166, 1.056, 0.554, 0.088, midnight, s * 0.28)
    b.oval(s * 0.215, 0.963, 0.527, 0.053, 0.025, 0.024, pink)
    b.line(
      [
        [s * 0.119, 1.312, 0.269],
        [s * 0.144, 1.449, 0.249],
        [s * 0.241, 1.514, 0.282],
      ],
      0.017,
      midnight,
    )
    b.oval(s * 0.241, 1.514, 0.282, 0.052, 0.056, 0.051, midnight)
    for (const i of [0, 1]) {
      b.feather(
        [s * 0.222, 0.832, 0.119 - i * 0.334],
        [s * 0.31, 0.52 + i * 0.056, 0.23 - i * 0.391],
        0.074,
        0.074,
        midnight,
      )
    }
  }
  for (let i = -1; i <= 1; i++)
    b.feather([i * 0.079, 1.282, 0.351], [i * 0.16, 1.41 - i * i * 0.064, 0.317], 0.089, 0.1, sun)
  b.line(
    [
      [-0.049, 0.985, 0.601],
      [0, 1.008, 0.612],
      [0.049, 0.985, 0.601],
    ],
    0.011,
    midnight,
  )
  insectWings(rig, 0.232, 1.139, -0.167)
}

export function buildSpider(rig) {
  rig.shadow = 0.91
  const b = rig.part('body')
  const dark = [0x1c143a, 0x68438c]
  const venom = [0xbd226d, 0xff6286]
  b.oval(0, 0.707, -0.246, 0.482, 0.51, 0.485, dark)
  b.oval(0, 0.551, 0.261, 0.433, 0.354, 0.33, dark)
  b.gem(0, 1.175, -0.195, 0.166, 0.113, 0.22, venom, undefined, 0.41)
  for (const s of sides) {
    b.oval(s * 0.167, 0.622, 0.555, 0.085, 0.093, 0.057, venom, [0, 0, -s * 0.32], 0.48)
    b.oval(s * 0.305, 0.706, 0.439, 0.045, 0.046, 0.043, venom, undefined, 0.64)
    b.oval(s * 0.175, 0.659, 0.607, 0.023, 0.025, 0.013, ivory, undefined, 0.72)
    b.rod([s * 0.136, 0.429, 0.537], [s * 0.089, 0.242, 0.592], 0.071, 0.003, ivory)
    b.gem(s * 0.322, 1.029, -0.331, 0.143, 0.063, 0.182, venom, [0, 0, -s * 0.75], 0.28)
    for (let i = 0; i < 4; i++) {
      const leg = rig.part('scuttle' + s * (i % 2 ? 1 : -1))
      const base = [s * 0.245, 0.512, 0.29 - i * 0.178]
      const joint = [s * (0.594 + (i === 1 || i === 2 ? 0.21 : 0)), 0.698, 0.558 - i * 0.376]
      const toe = [joint[0] + s * 0.144, 0.015, joint[2] * 1.25]
      leg.rod(base, joint, 0.071, 0.067, dark)
      leg.rod(joint, toe, 0.079, 0.004, midnight)
      leg.stone(...joint, 0.094, 0.1, 0.091, venom)
      leg.rod(joint, [joint[0] + s * 0.038, 0.528, joint[2] * 1.063], 0.087, 0.067, 0x77509f)
    }
  }
}

export function buildRabbit(rig) {
  rig.shadow = 0.634
  const b = rig.part('body')
  b.oval(0, 0.458, -0.071, 0.34, 0.394, 0.393, sun)
  b.oval(0, 0.487, 0.203, 0.251, 0.287, 0.142, ivory)
  b.oval(0, 0.829, 0.153, 0.394, 0.354, 0.345, sun)
  b.oval(0, 0.728, 0.416, 0.223, 0.128, 0.079, ivory)
  b.oval(0, 0.758, 0.493, 0.034, 0.024, 0.021, midnight)
  b.gem(0, 1.056, 0.412, 0.066, 0.103, 0.034, 0x65eeff, [-0.61, 0, 0], 0.7)
  b.oval(0, 0.454, -0.472, 0.162, 0.167, 0.161, ivory)
  const ears = rig.part('ears', [0, 1.07, 0.067])
  for (const s of sides) {
    ears.feather([s * 0.129, -0.091, 0.017], [s * 0.396, 0.729, -0.096], 0.145, 0.091, [0xec8218, 0xfffe72])
    ears.feather([s * 0.138, 0.003, 0.064], [s * 0.34, 0.574, 0.009], 0.079, 0.054, [0xff6042, 0xff9f42])
    ears.rod([s * 0.319, 0.483, -0.06], [s * 0.41, 0.765, -0.104], 0.094, 0.009, midnight)
    shinyEye(b, s * 0.164, 0.851, 0.466, 0.063)
    b.oval(s * 0.258, 0.759, 0.407, 0.053, 0.031, 0.032, 0xff7b43)
    b.feather([s * 0.254, 0.584, 0.094], [s * 0.205, 0.271, 0.359], 0.105, 0.103, sun)
    b.oval(s * 0.289, 0.287, -0.139, 0.178, 0.247, 0.249, sun)
    b.oval(s * 0.241, 0.102, 0.102, 0.151, 0.107, 0.255, ivory)
    // Trailing lightning-bolt fins.
    b.rod([s * 0.19, 0.438, -0.284], [s * 0.36, 0.776, -0.492], 0.107, 0.043, 0xfff36f, 0.57)
    b.rod([s * 0.36, 0.776, -0.492], [s * 0.219, 0.729, -0.453], 0.043, 0.074, 0xfff36f, 0.57)
    b.rod([s * 0.219, 0.729, -0.453], [s * 0.362, 1.038, -0.575], 0.075, 0.001, 0xfff36f, 0.57)
  }
}

export function buildBat(rig) {
  const b = rig.part('body')
  const fur = [0x231939, 0x614292]
  const red = [0xb11f4c, 0xf4496c]
  b.oval(0, 0.952, -0.035, 0.262, 0.343, 0.216, fur)
  b.oval(0, 1.147, 0.091, 0.371, 0.325, 0.291, fur)
  b.oval(0, 0.949, 0.073, 0.343, 0.119, 0.276, red)
  b.gem(0, 0.811, 0.304, 0.074, 0.131, 0.045, [0xee7821, 0xffff9c], undefined, 0.36)
  for (const s of sides) {
    b.feather([s * 0.207, 1.299, 0.062], [s * 0.414, 1.704, 0.014], 0.155, 0.094, fur)
    b.feather([s * 0.224, 1.337, 0.127], [s * 0.386, 1.611, 0.114], 0.091, 0.04, red)
    b.oval(s * 0.154, 1.191, 0.343, 0.071, 0.057, 0.036, 0xff315f, [0, 0, s * 0.43], 0.79)
    b.rod([s * 0.071, 1.071, 0.369], [s * 0.068, 0.962, 0.377], 0.033, 0.003, ivory)
    b.rod([s * 0.119, 0.71, 0.01], [s * 0.116, 0.552, 0.067], 0.059, 0.024, midnight)
    const wing = rig.part('wing' + s, [s * 0.203, 1.024, -0.072])
    const root = [0, 0, 0],
      corner = [s * 0.474, 0.422, -0.174]
    const edges = [
      [s * 0.091, -0.319, 0],
      [s * 0.447, -0.297, -0.116],
      [s * 0.82, -0.173, -0.071],
      [s * 1.012, 0.203, -0.02],
    ]
    wing.rod(root, corner, 0.071, 0.05, midnight)
    wing.rod(corner, [s * 0.572, 0.57, -0.173], 0.047, 0.002, ivory)
    for (const edge of edges) wing.rod(corner, edge, 0.036, 0.009, midnight)
    const triangles = []
    // Double-sided folded, scalloped membrane.
    function triangle(a, b, c) {
      triangles.push(...a, ...b, ...c, ...c, ...b, ...a)
    }
    triangle(root, corner, edges[0])
    for (let i = 1; i < edges.length; i++) {
      const a = edges[i - 1],
        c = edges[i]
      const fold = [(a[0] + c[0]) * 0.5, (a[1] + c[1]) * 0.5 + 0.093, (a[2] + c[2]) * 0.5 + 0.055]
      triangle(corner, a, fold)
      triangle(corner, fold, c)
    }
    const membrane = new T.BufferGeometry()
    membrane.setAttribute('position', new T.Float32BufferAttribute(triangles, 3))
    membrane.computeVertexNormals()
    wing.add(membrane, [0, 0, 0], [1, 1, 1], red)
  }
}

export function buildGhost(rig) {
  rig.shadow = 0.581
  const b = rig.part('body')
  const mist = [0x866be0, 0xefffff]
  const hood = new T.LatheGeometry(
    [
      [0, 0.247],
      [0.347, 0.208],
      [0.431, 0.279],
      [0.378, 0.538],
      [0.409, 0.894],
      [0.449, 1.109],
      [0.409, 1.304],
      [0.275, 1.457],
      [0, 1.527],
    ].map((p) => new T.Vector2(...p)),
    32,
  )
  const p = hood.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    p.setXYZ(
      i,
      p.getX(i),
      y + (y < 0.4 ? 0.112 * Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 5) : 0),
      p.getZ(i) - Math.max(0, 0.87 - y) ** 2,
    )
  }
  hood.computeVertexNormals()
  b.add(hood, [0, 0, 0], [1, 1, 1], mist)
  b.oval(0, 1.067, 0.371, 0.352, 0.271, 0.109, [0x4a278a, 0x160f34])
  b.feather([0, 1.362, 0], [0, 1.731, -0.379], 0.198, 0.177, mist)
  b.gem(0, 0.622, 0.326, 0.088, 0.135, 0.073, [0x822eff, 0x47fff3], undefined, 0.67)
  for (const s of sides) {
    b.oval(s * 0.135, 1.087, 0.469, 0.047, 0.087, 0.019, 0x55ffec, [0, 0, s * 0.247], 0.91)
    const hand = rig.part('arm' + s, [s * 0.327, 0.811, 0.106])
    hand.feather([s * 0.233, 0.165, 0.229], [0, 0, 0], 0.127, 0.143, mist)
  }
}

export function buildFairy(rig) {
  rig.shadow = 0.514
  const b = rig.part('body')
  const leaf = [0x15977f, 0xa2f56d]
  const bloom = [0xff558b, 0xffd1e8]
  b.oval(0, 0.841, 0, 0.214, 0.299, 0.198, leaf)
  b.oval(0, 1.165, 0.071, 0.313, 0.298, 0.296, [0xffbb7d, 0xfff7c9])
  b.oval(0, 1.225, -0.005, 0.353, 0.319, 0.302, leaf)
  b.oval(0, 1.477, 0.079, 0.142, 0.132, 0.144, sun)
  for (let i = 0; i < 7; i++) {
    const a = (i * Math.PI * 2) / 7
    b.feather(
      [0, 1.423, 0.066],
      [Math.cos(a) * 0.411, 1.482, Math.sin(a) * 0.401 + 0.075],
      0.134,
      0.095,
      bloom,
    )
    b.feather([0, 0.88, 0], [Math.sin(a) * 0.331, 0.513, Math.cos(a) * 0.331], 0.132, 0.126, leaf)
  }
  for (const s of sides) {
    shinyEye(b, s * 0.117, 1.174, 0.347, 0.046)
    b.oval(s * 0.179, 1.096, 0.295, 0.038, 0.02, 0.029, pink)
    b.feather([s * 0.095, 0.652, -0.041], [s * 0.127, 0.321, -0.081], 0.074, 0.072, leaf)
    b.feather([s * 0.091, 0.954, 0.063], [s * 0.392, 0.804, 0.241], 0.078, 0.073, 0xffdaa1)
  }
  b.rod([0.36, 0.664, 0.211], [0.426, 1.187, 0.322], 0.026, 0.022, 0xab6d32)
  b.gem(0.426, 1.187, 0.322, 0.079, 0.128, 0.08, [0x12c2ff, 0xafff58], undefined, 0.83)
  insectWings(rig, 0.142, 0.924, -0.159, true)
}

const pelts = {
  dire: {
    fur: [0x0d141d, 0x4c5663],
    tuft: [0x1e2b38, 0x8c9eae],
    boots: 0x0d1018,
    magic: 0xffb349,
    chin: 0xb7bcc0,
  },
  wolf: {
    fur: [0x482416, 0xa36336],
    tuft: [0xf14312, 0xfff672],
    boots: 0x4b2431,
    magic: 0xffd21d,
    chin: ivory,
  },
  icewolf: {
    fur: [0x486074, 0xc8dcea],
    tuft: [0x1476ff, 0x74fffd],
    boots: 0x162f71,
    magic: 0x69ffff,
    chin: 0xe5ffff,
  },
  shadow: {
    fur: [0x111327, 0x493563],
    tuft: [0x6113a7, 0xed5bff],
    boots: 0x151124,
    magic: 0xff59cc,
    chin: 0x58426c,
  },
}

// Short tapered tufts over the ruff and tail. One indexed draw per joint.
function ruff(part, center, radii, len, tint) {
  const v = [],
    idx = []
  for (let i = 0; i < 620; i++) {
    const a = i * 2.39996,
      h = 1 - (2 * i) / 620,
      r = Math.sqrt(1 - h * h)
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r
    const [px, py, pz] = center.map((n, k) => n + radii[k] * [x, h, z][k])
    const w = 0.018 + 0.009 * Math.sin(i * 15),
      l = len * (0.79 + 0.21 * Math.sin(i * 91))
    v.push(
      px - w * z,
      py,
      pz + w * x,
      px + w * z,
      py,
      pz - w * x,
      px + x * l * 0.45,
      py + l * (h * 0.48 - 0.44),
      pz + l * (0.44 * z - 0.91),
    )
    idx.push(i * 3, i * 3 + 1, i * 3 + 2)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  part.add(geo, [0, 0, 0], [1, 1, 1], tint)
}
export function buildWolf(rig, type) {
  const { fur, boots, magic, chin } = pelts[type],
    b = rig.part('body')
  rig.shadow = 1.05
  b.oval(0, 0.862, -0.103, 0.253, 0.284, 0.718, fur)
  b.oval(0, 0.85, 0.31, 0.284, 0.363, 0.387, fur)
  b.oval(0, 1.064, 0.466, 0.269, 0.404, 0.284, fur, [0.62, 0, 0])
  ruff(b, [0, 1.043, 0.445], [0.264, 0.375, 0.3], 0.145, fur)
  b.oval(0, 1.234, 0.715, 0.213, 0.22, 0.263, fur)
  b.feather([0, 1.135, 0.715], [0, 1.088, 1.119], 0.117, 0.06, chin)
  b.feather([0, 1.215, 0.721], [0, 1.158, 1.125], 0.124, 0.11, fur)
  b.oval(0, 1.17, 1.087, 0.071, 0.049, 0.046, 0x101016)
  for (const s of sides) {
    b.rod([0.113 * s, 1.342, 0.672], [0.214 * s, 1.614, 0.582], 0.107, 0.004, fur)
    b.feather([0.137 * s, 1.391, 0.762], [0.205 * s, 1.58, 0.61], 0.052, 0.025, boots)
    b.oval(0.107 * s, 1.254, 0.929, 0.053, 0.023, 0.021, boots, [0, 0.45 * s, 0.31 * s])
    b.oval(0.105 * s, 1.253, 0.944, 0.023, 0.014, 0.013, magic, undefined, 0.66)
    b.oval(0.104 * s, 1.252, 0.956, 0.007, 0.012, 0.005, midnight)
    b.feather([0.049 * s, 1.266, 0.959], [0.187 * s, 1.319, 0.816], 0.038, 0.032, fur)
    b.feather([0.111 * s, 1.163, 0.848], [0.24 * s, 1.052, 0.533], 0.084, 0.062, chin)
    for (const f of sides) {
      const leg = rig.part('leg' + s + ',' + f, [s * 0.17, 0.829, f * 0.442 - 0.06])
      const knee = [0, -0.36, f === 1 ? -0.06 : 0.095],
        ankle = [0, -0.557, f === 1 ? 0.014 : -0.138]
      leg.oval(0, -0.109, 0, 0.118, 0.286, f === 1 ? 0.133 : 0.184, fur, [-0.21 * f, 0, 0])
      leg.rod([0, -0.089, 0], knee, 0.121, 0.072, fur)
      leg.rod(knee, ankle, 0.081, 0.054, fur)
      leg.rod(ankle, [0, -0.765, ankle[2] + 0.042], 0.055, 0.046, boots)
      for (let j = -1; j <= 1; j++) leg.oval(j * 0.044, -0.765, ankle[2] + 0.092, 0.039, 0.058, 0.095, boots)
    }
  }
  const tail = rig.part('tail', [0, 0.954, -0.673])
  tail.feather([0, 0.046, 0], [0, -0.433, -0.77], 0.138, 0.129, fur)
  tail.feather([0, -0.246, -0.438], [0, -0.503, -0.938], 0.097, 0.09, fur)
  ruff(tail, [0, -0.216, -0.392], [0.13, 0.17, 0.281], 0.134, fur)
}
