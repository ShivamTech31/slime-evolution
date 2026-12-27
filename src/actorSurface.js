import * as T from 'three'

// Joint-local coordinates keep the grain attached to the animated surface.
const noise = new Uint8Array(128 * 128)
let seed = 7123
for (let i = 0; i < noise.length; i++) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  noise[i] = seed >>> 24
}
const grain = new T.DataTexture(noise, 128, 128, T.RedFormat)
grain.wrapS = grain.wrapT = T.RepeatWrapping
grain.generateMipmaps = true
grain.minFilter = T.LinearMipMapLinearFilter
grain.magFilter = T.LinearFilter
grain.needsUpdate = true
export function actorSurface(type, hurt) {
  const material = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.64 })
  const style = ['dire', 'wolf', 'icewolf', 'shadow', 'rabbit', 'bee', 'bat'].includes(type)
    ? 'fur'
    : ['dragon', 'drake', 'lizard', 'serpent', 'centipede', 'spider'].includes(type)
      ? 'scale'
      : 'grain'
  material.customProgramCacheKey = () => style
  material.onBeforeCompile = (s) => {
    s.uniforms.actorHit = hurt
    s.uniforms.actorNoise = { value: grain }
    const common = 'varying vec4 coat; varying vec3 jointPos;\n'
    s.vertexShader =
      common +
      'attribute vec4 paint;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n coat=paint; jointPos=position;',
      )
    s.fragmentShader =
      common +
      'uniform float actorHit; uniform sampler2D actorNoise;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   vec2 uvSkin=jointPos.xy+jointPos.z*vec2(.68,-.45);
   float fleck=texture2D(actorNoise,uvSkin*1.85).r;
   float grainShade=.68+fleck*.54+.24*texture2D(actorNoise,uvSkin*.29).r;
   float alloy=clamp(-coat.a,0.,1.);
   ${
     style === 'fur'
       ? `
     float strand=texture2D(actorNoise,vec2(uvSkin.x*2.6+sin(uvSkin.y*17.)*.025,uvSkin.y*.13)).r;
     grainShade*=.48+strand;
   `
       : style === 'scale'
         ? `
     vec2 tile=uvSkin*vec2(10.,14.);
     tile.x+=.5*mod(floor(tile.y),2.);
     vec2 cell=fract(tile)-.5;
     float ridge=cell.y+cell.x*cell.x*1.5;
     float aa=max(.04,fwidth(ridge));
     grainShade*=mix(1.,1.-.51*exp(-abs(ridge-.45)*15.)+.22*exp(-abs(ridge-.32)*12.),1.-smoothstep(.2,.95,aa));
   `
         : ''
   }
   diffuseColor.rgb=mix(coat.rgb,vec3(dot(coat.rgb,vec3(.21,.72,.07))),.11)*grainShade;
  `,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          `
   float metalnessFactor=alloy*.68;
   roughnessFactor=clamp(${style === 'fur' ? '.86' : style === 'scale' ? '.41' : '.63'}-.38*alloy+.19*(fleck-.5),.18,.95);
  `,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
   totalEmissiveRadiance+=max(coat.a,0.)*coat.rgb+vec3(1.,.14,.05)*min(.8,actorHit);
   float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   totalEmissiveRadiance+=vec3(.17,.24,.32)*(.09+.8*alloy)*pow(grazing,3.);
  `,
        )
  }
  return material
}
