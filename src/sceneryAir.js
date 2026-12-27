import * as T from 'three'
import { rgb, mix, TAU } from './sceneryMesh.js'

export function sky(parent, cave, rng, backdrop) {
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      zenith: { value: rgb(cave ? 0x030911 : 0x2787df) },
      haze: { value: rgb(cave ? 0x223646 : 0xfff3ca) },
    },
    vertexShader: `varying vec3 ray;
      void main(){ray=position-cameraPosition; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 ray; uniform vec3 zenith; uniform vec3 haze;
      void main(){
        vec3 p=normalize(ray);
        float glow=pow(max(dot(p,normalize(vec3(-.4,.45,-1.))),0.),15.);
        vec3 c=mix(haze,zenith,pow(clamp(p.y*1.55,0.,1.),.65)) + vec3(.34,.44,.55)*glow;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(88, 28, 16), skyMat)
  dome.renderOrder = -1
  parent.add(dome)
  for (let i = 0; i < 38; i++) {
    const a = (i * TAU) / 38,
      r = rng(50, 69)
    const x = Math.sin(a) * r,
      z = -Math.cos(a) * r
    const h = rng(8, 26),
      w = rng(7, 15)
    backdrop.column(
      [
        [x, -6, z, w * 1.7, w * 1.7, 0x759ed7],
        [x, h * 0.35, z, w, w, 0x8eb6dd],
        [x + 1, h * 0.74, z, w * 0.37, w * 0.37, 0x96b5dd],
        [x + 0.8, h * 0.8, z, w * 0.3, w * 0.3, 0xe0f4ff],
        [x + 1.5, h, z, 0.12 * w, 0.12 * w, 0xffffff],
      ],
      8,
      rng(0, TAU),
    )
    if (i % 3 === 0) {
      const y = rng(13, 22)
      for (let j = 0; j < 7; j++) {
        backdrop.lump(x + rng(-9, 9), y + rng(-2, 2), z, 6, rng(2, 5), 5, 0xebffff, 0.15, 0, 0xffffff)
      }
    }
  }
}

export function particles(parent, cave, rng, clock, glows) {
  const pos = [],
    colors = [],
    params = []
  function point(x, y, z, shade, size, drift) {
    const c = rgb(shade)
    pos.push(x, y, z)
    colors.push(c.r, c.g, c.b)
    params.push(size, drift, rng(0, TAU))
  }
  for (const glow of glows) point(...glow, 0)
  for (let i = 0; i < 590; i++) {
    const a = rng(0, TAU),
      r = Math.sqrt(rng()) * 28
    point(
      Math.sin(a) * r,
      rng(0.6, 6),
      Math.cos(a) * r,
      rng() < 0.56 ? (cave ? 0x7fffff : 0xffe06e) : 0xfffdab,
      rng(0.054, 0.155),
      1,
    )
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('params', new T.Float32BufferAttribute(params, 3))
  const mat = new T.ShaderMaterial({
    uniforms: { uTime: clock, screenH: { value: 750 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexColors: true,
    vertexShader: `attribute vec3 params; varying vec4 col;
      varying float star;
      uniform float screenH; uniform float uTime;
      void main(){
        float t=uTime*.8+params.z;
        star=params.y;
        vec3 p = position + params.y*vec3(sin(t*.64)*1.22,.48*sin(t),.8*cos(t*.83));
        vec4 mv = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*mv;
        float d=max(.1,-mv.z);
        gl_PointSize=clamp(screenH * params.x/d,1.,360.);
        float alpha = mix(.36+.028*sin(t*1.6),.72+.26*sin(t*2.),params.y);
        col=vec4(color,alpha*smoothstep(1.,4.,d)*(1.-smoothstep(22.,50.,d)));
      }`,
    fragmentShader: `varying vec4 col; varying float star;
      void main(){
        vec2 d=abs(gl_PointCoord-.5)*2.;
        float a=pow(max(0.,1.-length(d)),2.);
        if(star>.5) a += smoothstep(.41,.0,d.x+d.y);
        gl_FragColor=vec4(col.rgb,col.a*a);
        #include <colorspace_fragment>
      }`,
  })
  const dots = new T.Points(geo, mat)
  dots.frustumCulled = false
  const dims = new T.Vector2()
  dots.onBeforeRender = (renderer) => {
    mat.uniforms.screenH.value = renderer.getDrawingBufferSize(dims).y
  }
  parent.add(dots)
}

export function waterfall(parent, cave, rng, b, glows) {
  const x = 13.5,
    z = -27.8,
    a = -0.42
  const geo = new T.PlaneGeometry(5.4, 12.4, 6, 3)
  const mat = new T.ShaderMaterial({
    uniforms: { uTime: parent.userData.time },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexShader: `varying vec2 tex;
      void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 tex; uniform float uTime;
      void main(){
        vec2 p=tex;
        float t=p.y*7.+uTime*2.9;
        float streak=sin(33.*p.x+sin(8.*p.x)*3.+sin(t))*.09+sin(133.*p.x+sin(t*2.+p.x*16.))*.06+.72;
        float white=smoothstep(.61,1.,p.y)+.54*(1.-smoothstep(.0,.23,p.y));
        vec3 c=mix(vec3(.10,.69,.88),vec3(.91,1.,1.),white+streak-.63);
        float edge=smoothstep(0.,.07,min(p.x,1.-p.x));
        gl_FragColor=vec4(c,.87*streak*edge+.14);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.rotation.y = a
  mesh.position.set(x, 5.6, z)
  parent.add(mesh)
  glows.push([x, 4, z + 0.6, 0x67ffff, 10])
  for (let i = 0; i < 32; i++) {
    const w = rng(-2.9, 2.9)
    b.lump(
      x + Math.cos(a) * w - 0.22,
      rng(0.2, 0.86),
      z - Math.sin(a) * w + 0.53,
      rng(0.25, 0.98),
      rng(0.32, 0.87),
      rng(0.46, 0.91),
      0xc8faff,
      0.19,
    )
  }
  b.column(
    [
      [x + 1.28, -3, z - 2.6, 4.4, 4, 0x28345a],
      [x + 1.28, 11.5, z - 2.6, 3.9, 3, 0x617495],
      [x + 1.28, 11.83, z - 2.6, 3.96, 3.06, 0x82efff],
    ],
    10,
  )
  if (cave) {
    for (const [base, w, h] of [
      [-8, 3, 18],
      [1, 4, 24],
      [12, 2, 16],
    ]) {
      const beam = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          vertexShader: `varying vec2 tex;
          void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader: `varying vec2 tex;void main(){
          float f=smoothstep(0.,.3,tex.x)*(1.-smoothstep(.5,1.,tex.x));
          gl_FragColor=vec4(.38,.91,1.,f*tex.y*.145);
        }`,
        }),
      )
      beam.rotation.z = -0.44
      beam.position.set(base, 7, -8 - base * 0.51)
      parent.add(beam)
    }
  }
}
