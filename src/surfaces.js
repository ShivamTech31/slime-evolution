import * as T from 'three'
export const slate = new T.TextureLoader().load('./slate.webp')
slate.wrapS = slate.wrapT = T.RepeatWrapping
slate.anisotropy = 1
slate.repeat.set(12, 12)
export function terrain(map, cave, low) {
  if (low) {
    const simple = new T.MeshBasicMaterial({ map })
    simple.onBeforeCompile = (s) => {
      s.uniforms.slate = { value: slate }
      s.fragmentShader =
        'uniform sampler2D slate;\n' +
        s.fragmentShader.replace(
          '#include <map_fragment>',
          '#include <map_fragment>\ndiffuseColor.rgb*=texture2D(slate,vMapUv*12.).r*1.55;',
        )
    }
    return simple
  }
  const mat = new T.MeshStandardMaterial({
    map,
    bumpMap: slate,
    bumpScale: cave ? 0.19 : 0.09,
    roughness: cave ? 0.3 : 0.86,
    metalness: cave ? 0.16 : 0,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.rock = { value: slate }
    s.fragmentShader =
      'uniform sampler2D rock;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
   #include <map_fragment>
   float relief=texture2D(rock,vMapUv*12.).r;
   float grain=texture2D(rock,vMapUv*41.).r;
   diffuseColor.rgb *= pow(max(.06,relief*1.81),1.68)*(.42+grain);
  `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+(grain-.46)*.62,.1,.96);
  `,
        )
  }
  return mat
}
export function detail(s, wind) {
  if (wind) {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.rgb*=vec3(.44,.49,.48);',
    )
    return
  }
  s.uniforms.rock = { value: slate }
  s.vertexShader =
    'varying vec3 rockPos;\n' +
    s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrockPos=position;')
  s.fragmentShader =
    'varying vec3 rockPos; uniform sampler2D rock;\n' +
    s.fragmentShader.replace(
      '#include <color_fragment>',
      `
 #include <color_fragment>
 vec3 q=rockPos*.152;
 float mineral=texture2D(rock,q.xz+q.y*vec2(.52,.83)).r;
 float value=dot(diffuseColor.rgb,vec3(.23,.64,.13));
 diffuseColor.rgb=mix(vec3(value),diffuseColor.rgb,.58)*pow(max(.07,mineral*1.85),1.75)*${wind ? '.62' : '.76'};
 `,
    )
}
// Arcades frame the fight lane. Their columns stand outside the movement path.
export function architecture(scene, g) {
  const room = g.room
  if (
    !room ||
    ['Birth Cave', 'Cavern Passage', 'Storm Vault', 'Jura Forest', 'Jura Frontier', 'Western Pass'].includes(
      room,
    )
  )
    return
  const ruin = ['Ancient Ruins', 'Time Rift', 'Labyrinth'].includes(room)
  const parts = []
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const x = s * 9,
        z = 15 - i * 5,
        h = ruin ? 3 + ((i * 7 + 4 * s + 12) % 5) : 6
      parts.push([x, h / 2 - 0.4, z, 1.6, h + 1, 1.6], [x, 1, z, 2.3, 2, 2.3], [x, h, z, 2.1, 0.52, 2.1])
      if (!ruin && i < 6) parts.push([x, h - 0.22, z - 2.5, 1.5, 0.8, 5])
      if (!ruin) parts.push([x, 3, z + 1, 1.85, 6.5, 1.1])
    }
  const geo = new T.BoxGeometry(),
    mat = new T.MeshStandardMaterial({ color: 0x909192, roughness: 0.83 })
  mat.onBeforeCompile = (s) => {
    s.uniforms.rock = { value: slate }
    s.fragmentShader =
      'uniform sampler2D rock;\n' +
      s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb*=pow(texture2D(rock,vUv).r,2.);')
  }
  mat.defines = { USE_UV: '' }
  const blocks = new T.InstancedMesh(geo, mat, parts.length)
  parts.forEach(([x, y, z, w, h, d], i) =>
    blocks.setMatrixAt(i, new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z)),
  )
  scene.add(blocks)
  return {
    dispose() {
      blocks.removeFromParent()
      blocks.dispose()
      geo.dispose()
      mat.dispose()
    },
  }
}
