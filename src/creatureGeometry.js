import { actorSurface } from './actorSurface.js'
import * as T from 'three'

// Each animated joint owns one indexed, vertex-coloured mesh. The small source
// shapes are copied into it at build time and never uploaded to the GPU.
const ball = new T.SphereGeometry(1, 18, 12)
const pebble = new T.SphereGeometry(1, 8, 5)
const rock = new T.DodecahedronGeometry(1)
const gem = new T.OctahedronGeometry(1)
const up = new T.Vector3(0, 1, 0)
const quill = new T.SphereGeometry(1, 9, 7)
const quillPos = quill.attributes.position
for (let i = 0; i < quillPos.count; i++) {
  const y = quillPos.getY(i)
  const taper = (1 - y * 0.55) * (1 - Math.abs(y) ** 3 * 0.5)
  quillPos.setXYZ(i, quillPos.getX(i) * taper, y, quillPos.getZ(i) * taper)
}
quill.computeVertexNormals()

const cylinders = new Map()
const directed = (a, b) => {
  const delta = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a))
  return {
    midpoint: a.map((v, i) => (v + b[i]) * 0.5),
    length: delta.length(),
    rotation: new T.Quaternion().setFromUnitVectors(up, delta.normalize()),
  }
}

class Part {
  constructor(pivot, surface) {
    this.pivot = pivot
    this.surface = surface
    this.positions = []
    this.normals = []
    this.colors = []
    this.indices = []
  }

  add(shape, center, scale, color, rotation = [0, 0, 0], glow = 0) {
    const q = rotation.isQuaternion ? rotation : new T.Quaternion().setFromEuler(new T.Euler(...rotation))
    const model = new T.Matrix4().compose(new T.Vector3(...center), q, new T.Vector3(...scale))
    const normal = new T.Matrix3().getNormalMatrix(model)
    const start = this.positions.length / 3
    const p = shape.attributes.position
    const n = shape.attributes.normal
    const v = new T.Vector3()
    const low = new T.Color(Array.isArray(color) ? color[0] : color)
    const high = Array.isArray(color) ? new T.Color(color[1]) : null
    const paint = new T.Color()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(model)
      this.positions.push(v.x, v.y, v.z)
      v.fromBufferAttribute(n, i).applyNormalMatrix(normal)
      this.normals.push(v.x, v.y, v.z)
      const c = high ? paint.lerpColors(low, high, p.getY(i) * 0.5 + 0.5) : low
      this.colors.push(c.r, c.g, c.b, glow)
    }
    if (shape.index) {
      for (const i of shape.index.array) this.indices.push(start + i)
    } else {
      for (let i = 0; i < p.count; i++) this.indices.push(start + i)
    }
  }

  oval(x, y, z, w, h, d, color, rotation, glow) {
    this.add(Math.max(w, h, d) < 0.035 ? pebble : ball, [x, y, z], [w, h, d], color, rotation, glow)
  }
  stone(x, y, z, w, h, d, color, rotation, glow) {
    this.add(rock, [x, y, z], [w, h, d], color, rotation, glow)
  }
  gem(x, y, z, w, h, d, color, rotation, glow) {
    this.add(gem, [x, y, z], [w, h, d], color, rotation, glow)
  }
  feather(a, b, width, depth, color, glow) {
    const { midpoint, rotation, length } = directed(a, b)
    this.add(quill, midpoint, [width, length * 0.5, depth], color, rotation, glow)
  }
  rod(a, b, base, tip, color, glow) {
    const { midpoint, rotation, length } = directed(a, b)
    const taper = tip / base
    if (!cylinders.has(taper)) cylinders.set(taper, new T.CylinderGeometry(taper, 1, 2, 8))
    this.add(cylinders.get(taper), midpoint, [base, length * 0.5, base], color, rotation, glow)
  }
  line(points, radius, color, glow) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    this.add(
      new T.TubeGeometry(curve, points.length * 3, radius, 6),
      [0, 0, 0],
      [1, 1, 1],
      color,
      undefined,
      glow,
    )
  }
  finish() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    geometry.setAttribute('paint', new T.Float32BufferAttribute(this.colors, 4))
    geometry.setIndex(this.indices)
    return { geometry, pivot: this.pivot, surface: this.surface }
  }
}

export class Rig {
  constructor() {
    this.parts = {}
    this.shadow = 0.63
  }
  part(name, anchor = [0, 0, 0], surface = 'skin') {
    this.parts[name] ??= new Part(anchor, surface)
    return this.parts[name]
  }
  finish() {
    const parts = Object.entries(this.parts).map(([name, part]) => ({ name, ...part.finish() }))
    return { parts, shadow: this.shadow, references: 0 }
  }
}

// Two broad soft bands keep silhouettes legible in the blue cave and warm
// forest. Magic stones retain their local colour, even in backlight.
const vertexShader = `
  #include <common>
  #include <fog_pars_vertex>
  attribute vec4 paint;
  varying vec4 tint;
  varying vec3 eyeNormal;
  varying vec3 toEye;
  varying vec3 local;
  void main() {
    local = position;
    eyeNormal = normalMatrix * normal;
    tint = paint;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.);
    toEye = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const fragmentShader = `
  #include <common>
  #include <fog_pars_fragment>
  varying vec4 tint;
  varying vec3 eyeNormal;
  varying vec3 toEye;
  varying vec3 local;
  uniform float hurt;
  void main() {
    vec3 n = normalize(eyeNormal);
    vec3 eye = normalize(toEye);
    vec3 key = normalize(mat3(viewMatrix) * vec3(-.52, .88, .32));
    float rim = 1. - clamp(dot(n, eye),0.,1.);
    float diffuse = dot(n, key);
    float shade = smoothstep(-.38, .22, diffuse);
    vec3 light = mix(vec3(.34,.39,.57), vec3(.93,.96,1.0), shade)
               + vec3(.28,.21,.12) * max(0., diffuse);
    vec3 result = mix(tint.rgb * light + vec3(.008,.008,.016) * (1. - shade),
                      tint.rgb * 1.32, tint.a);
    float alpha = 1.;
    #ifdef LIQUID
      vec3 refl=reflect(-eye,n);
      vec3 ray=normalize(refl*mat3(viewMatrix));
      float y=local.y;
      float ripple=sin(ray.x*29.+ray.z*21.)*.045+sin(ray.z*17.+ray.y*23.)*.025;
      float edge=pow(rim,2.6);
      float pool=exp(-9.*abs(y-.09));
      float caustic=pow(.5+.5*sin(22.*local.x+sin(local.z*27.+y*18.)*1.5),4.);
      float vein=pow(1.-abs(sin(7.*ray.x+4.*ray.z+sin(11.*ray.y))),3.);
      result=tint.rgb*(.055+.17*shade+.23*edge+pool*(.9+.8*caustic)+.13*vein);
      result+=vec3(.01,.34,.52)*pow(max(.0,1.-y),2.)*(.51+.49*caustic);
      result+=vec3(.11,.42,.62)*edge;
      float sky=smoothstep(.18,.71,ray.y+ripple);
      float shine=pow(max(0.,dot(ray,normalize(vec3(-.38,.83,-.41)))),18.);
      result+=vec3(.47,.73,.93)*sky*(.095+.2*vein+shine*2.);
      result+=vec3(.62,.88,1.)*pow(max(0.,dot(refl,normalize(vec3(.68,.54,.5)))),110.);
      result+=vec3(.74,.91,1.)*pow(max(0.,dot(n,normalize(eye+key))),95.)*1.8;
      result+=vec3(.19,.67,.92)*smoothstep(.68,.92,rim);
      alpha=.8+.2*min(1.,sky+edge+pool);
    #elif defined(JELLY)
      float h = local.y;
      vec3 blue = mix(vec3(.006,.12,.72), vec3(.038,.78,1.25), smoothstep(.08,.88,h));
      blue += vec3(.0,.48,.58) * exp(-65. * pow(abs(h - .20), 2.));
      result = blue * (.58 + .42 * shade) * (.58+.42*smoothstep(.06,.68,h));
      result += vec3(.38,.89,1.) * pow(rim, 2.1);
      float glint = max(0., dot(n, normalize(eye + vec3(-.8, .92, -.22))));
      result += vec3(.26,.52,.67) * pow(glint, 13.) + vec3(.95) * smoothstep(.983,.989,glint);
      float spot = max(0., dot(n, normalize(eye + vec3(.86, .72, -.36))));
      result += vec3(.68) * smoothstep(.992,.998,spot);
      alpha = .84 + .15 * min(1., rim * 2. + pow(glint, 11.));
    #else
      result += vec3(.13,.20,.25) * pow(rim, 3.) * (.45 + shade);
      #ifdef WING
        alpha = .42 + .54 * max(tint.a, rim);
        result += vec3(.08,.17,.22);
      #endif
    #endif
    gl_FragColor = vec4(mix(result, vec3(1.6,.54,.46), min(.88,hurt)), alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

export function surfaceMaterial(surface, hurt, type) {
  if (surface === 'skin') return actorSurface(type, hurt)
  const uniforms = T.UniformsUtils.clone(T.UniformsLib.fog)
  uniforms.hurt = hurt
  return new T.ShaderMaterial({
    side: surface === 'skin' ? T.DoubleSide : T.FrontSide,
    defines: { [surface.toUpperCase()]: 1 },
    uniforms,
    vertexShader,
    fragmentShader,
    fog: true,
    transparent: surface !== 'skin',
    depthWrite: surface === 'skin',
  })
}

const shadowShape = new T.PlaneGeometry(2, 2)
shadowShape.rotateX(-Math.PI / 2)
const shadowInk = new T.ShaderMaterial({
  vertexShader: `
    varying vec2 st;
    void main() {
      st = uv * 2. - 1.;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }
  `,
  fragmentShader: `
    varying vec2 st;
    void main() {
      float d = length(st);
      gl_FragColor = vec4(.023,.043,.108, .64 * (1. - smoothstep(.29, 1., d)));
      #include <colorspace_fragment>
    }
  `,
  transparent: true,
  depthWrite: false,
})

export function contactShadow() {
  const mesh = new T.Mesh(shadowShape, shadowInk)
  mesh.position.y = 0.068
  mesh.renderOrder = -2
  return mesh
}
