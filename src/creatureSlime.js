import * as T from 'three'

const sides = [-1, 1]

export function buildSlime(rig, type) {
  rig.shadow = 1.13
  const body = rig.part('body')
  const jelly = rig.part('shell', [0, 0, 0], 'jelly')
  const eyes = rig.part('eyes', [0, 0.52, 0])
  const sprout = rig.part('sprout', [0, 1.025, 0])
  const contour = [
    [0, 0.008],
    [0.36, 0.012],
    [0.51, 0.042],
    [0.61, 0.112],
    [0.662, 0.213],
    [0.677, 0.335],
    [0.668, 0.475],
    [0.625, 0.614],
    [0.563, 0.747],
    [0.47, 0.859],
    [0.36, 0.941],
    [0.236, 1.004],
    [0.108, 1.038],
    [0, 1.045],
  ]
  const shell = new T.LatheGeometry(
    contour.map((p) => new T.Vector2(...p)),
    48,
  )
  const position = shell.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i)
    const wobble = 1 + Math.cos(Math.atan2(x, z) * 5) * (1 - y) ** 5 * 0.04
    position.setXYZ(i, x * wobble, y, z * wobble)
  }
  shell.computeVertexNormals()
  jelly.add(shell, [0, 0, 0], [1, 1, 1], 0xffffff)
  body.add(shell, [0, 0.046, 0], [0.865, 0.79, 0.865], [0x0467ed, 0x37e7ff], undefined, 0.52)

  for (const s of sides) {
    const tilt = [-0.147, s * 0.343, 0]
    eyes.oval(s * 0.223, 0, 0.633, 0.058, 0.113, 0.037, [0x0c3772, 0x021539], tilt)
    eyes.oval(s * 0.223 - 0.011, 0.044, 0.669 + s * 0.003, 0.018, 0.025, 0.011, 0xffffff, tilt, 0.9)
    eyes.oval(s * 0.223 + 0.013, -0.046, 0.666 - s * 0.006, 0.009, 0.012, 0.01, 0x81eaff, tilt, 0.75)
    body.oval(0.366 * s, 0.365, 0.569, 0.087, 0.038, 0.017, 0xff9aaf, [0, s * 0.585, 0], 0.56)
    for (const n of [-1, 0, 1]) {
      body.oval(
        0.366 * s + n * 0.029,
        0.367,
        0.587 - n * 0.018 * s,
        0.005,
        0.017,
        0.005,
        0xffd7ce,
        [0, 0, -0.37],
        0.8,
      )
    }
    // Air pockets caught inside the gel, visible on the back in chase view.
    for (let i = 0; i < 5; i++) {
      const a = s * (0.73 + i * 0.48),
        h = 0.25 + ((i * 7 + (s + 1)) % 5) * 0.085
      const r = 0.643 - Math.max(0, h - 0.44) * 0.29
      const size = i % 2 ? 0.018 : 0.042
      body.oval(Math.sin(a) * r, h, Math.cos(a) * r, size, size, size, 0xc1ffff, undefined, 0.74)
    }
  }
  body.line(
    [
      [-0.085, 0.382, 0.672],
      [-0.048, 0.349, 0.683],
      [0, 0.343, 0.684],
      [0.048, 0.349, 0.683],
      [0.085, 0.382, 0.672],
    ],
    0.013,
    0x113356,
  )
  body.oval(-0.362, 0.789, 0.385, 0.099, 0.043, 0.021, 0xffffff, [-0.67, -0.64, 0.42], 0.92)
  body.oval(-0.459, 0.71, 0.355, 0.035, 0.03, 0.022, 0xffffff, [-0.46, -0.79, 0.42], 0.93)
  body.oval(0.36, 0.805, -0.377, 0.084, 0.04, 0.022, 0xddfcff, [0.64, -0.67, -0.23], 0.94)
  body.oval(0.455, 0.727, -0.348, 0.029, 0.025, 0.02, 0xddfcff, [0.52, -0.73, 0], 0.92)

  sprout.line(
    [
      [0, -0.03, 0],
      [0.007, 0.072, 0.009],
      [-0.015, 0.167, 0.019],
    ],
    0.024,
    0x518d37,
  )
  for (const s of sides) {
    const tip = s === -1 ? [-0.322, 0.296, -0.056] : [0.274, 0.367, 0.003]
    const color =
      type === 'slime'
        ? [0x3eb937, 0xceff54]
        : type === 'magical'
          ? [0x03c799, 0xa9fff9]
          : [0xff902d, 0xfff38c]
    sprout.feather([-0.014, 0.107, 0.016], tip, 0.084, 0.113, color, 0.18)
    const vein = [tip[0] * 0.78, tip[1] - 0.036, tip[2] + 0.023]
    sprout.line([[0, 0.111, 0.013], [tip[0] * 0.46, tip[1] * 0.73, 0.113], vein], 0.009, 0xd0ff9d, 0.15)
  }
  if (type === 'slime') return

  const gold = [0xc77021, 0xfff599]
  const elemental = type === 'elemental'
  const color = elemental ? [0xfa3159, 0xffd539] : [0x7031df, 0xff95f2]
  for (const s of sides) {
    body.gem(0, 0.815, 0.56 * s, 0.091, 0.127, 0.055, gold, [s * -0.74, 0, 0], 0.24)
    body.gem(0, 0.84, 0.588 * s, 0.058, 0.088, 0.044, color, [s * -0.74, 0, 0], 0.74)
    // Side fins flare backward to preserve the face's silhouette.
    for (let i = 0; i < 3; i++) {
      body.feather(
        [s * 0.55, 0.49 - i * 0.068, 0.016],
        [s * (0.91 - i * 0.055), 0.86 - i * 0.16, -0.26],
        0.092,
        0.082,
        [0x1e7ae5, 0xc3ffff],
        0.35,
      )
    }
    body.gem(s * 0.676, 0.499, 0.024, 0.076, 0.114, 0.103, gold, [0, 0, s * 0.1], 0.25)
  }
  const crown = rig.part('crown', [0, 0.954, 0])
  crown.add(new T.TorusGeometry(0.31, 0.022, 6, 32), [0, 0, 0], [1, 1, 1], gold, [Math.PI / 2, 0, 0], 0.28)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    crown.gem(
      0.32 * Math.sin(a),
      0.034,
      0.32 * Math.cos(a),
      0.042,
      elemental && i % 2 === 0 ? 0.14 : 0.066,
      0.042,
      i % 2 ? gold : color,
      undefined,
      0.46,
    )
  }
  if (!elemental) return
  const orbit = rig.part('orbit', [0, 0.511, 0])
  for (const [i, c] of [0xff6f37, 0x4af9ff, 0xad67ff].entries()) {
    const a = (i * Math.PI * 2) / 3
    const x = Math.sin(a) * 1.052,
      z = Math.cos(a) * 1.052
    orbit.gem(x, 0, z, 0.065, 0.111, 0.065, [c, 0xffffff], undefined, 0.81)
    orbit.gem(x + 0.128 * Math.cos(a), -0.07, z - 0.128 * Math.sin(a), 0.024, 0.04, 0.024, c, undefined, 0.72)
  }
}
