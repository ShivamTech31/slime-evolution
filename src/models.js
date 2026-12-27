import * as T from 'three'
import { Rig, surfaceMaterial, contactShadow } from './creatureGeometry.js'

import { buildBat, buildBee, buildGhost, buildWolf, buildSpider, buildRabbit } from './creatureBeasts.js'
import { buildGolem, buildGuardian } from './creatureKin.js'
import { gel, dragon, warrior, crawler } from './storyModels.js'
const makers = {
  gel,
  awakened: gel,
  dragon,
  drake: dragon,
  lizard: dragon,
  serpent: crawler,
  centipede: crawler,
  dire: buildWolf,
  hero: warrior,
  human: warrior,
  kijin: warrior,
  orc: warrior,
  demon: warrior,
  inferno: warrior,
  knight: warrior,
  slime: gel,
  magical: gel,
  elemental: gel,
  bee: buildBee,
  spider: buildSpider,
  bat: buildBat,
  rabbit: buildRabbit,
  ghost: buildGhost,
  fairy: warrior,
  golem: buildGolem,
  goblin: warrior,
  guardian: buildGuardian,
  wolf: buildWolf,
  icewolf: buildWolf,
  shadow: buildWolf,
}
const cached = {}
export function createActor(type) {
  if (!cached[type]) {
    const rig = new Rig()
    makers[type](rig, type)
    cached[type] = rig.finish()
  }
  const data = cached[type],
    group = new T.Group(),
    pivot = new T.Group(),
    shadow = contactShadow(),
    mats = {},
    hurt = { value: 0 },
    parts = {}
  data.references++
  group.add(shadow, pivot)
  shadow.scale.setScalar(data.shadow)
  for (const part of data.parts) {
    const mesh = new T.Mesh(part.geometry, (mats[part.surface] ??= surfaceMaterial(part.surface, hurt, type)))
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.position.fromArray(part.pivot)
    parts[part.name] = mesh
    pivot.add(mesh)
  }
  if (type === 'lizard') pivot.scale.setScalar(0.54)
  if (type === 'goblin') pivot.scale.set(0.83, 0.72, 0.79)
  if (type === 'fairy') pivot.scale.setScalar(0.63)
  if (type === 'orc') pivot.scale.set(1.74, 1.29, 1.42)
  if (type === 'drake') pivot.scale.setScalar(0.72)
  const jelly = !!parts.shell,
    fly = ['bee', 'bat', 'ghost', 'fairy'].includes(type)
  return {
    group,
    update(t, dt, m, atk, hit, jump = 0) {
      const gait = Math.sin(t * (parts.shin1 ? 10 : 14)),
        bounce = Math.abs(gait) * m
      hurt.value = hit * 3.8
      pivot.position.y = jump + (fly ? 0.15 * Math.sin(t * 3.5) : bounce * (jelly ? 0.21 : 0.08))
      pivot.rotation.x = Math.sin(atk * 9) * 0.34
      pivot.position.z = atk * 1.3
      if (parts.cape) parts.cape.rotation.x = 0.05 + 0.24 * m + 0.038 * Math.sin(t * 3)
      if (parts.tail) parts.tail.rotation.y = Math.sin(t * (3 + m * 4)) * 0.24
      if (parts.neck) {
        parts.neck.rotation.x = 0.13 + Math.sin(t * 1.65) * 0.045 + atk
        parts.neck.rotation.y = Math.sin(t * 0.91) * 0.1
      }
      if (type === 'drake') pivot.position.y += 1.6 + 0.33 * Math.sin(t * 4)
      if (type === 'serpent') pivot.rotation.y = 0.14 * Math.sin(t * 5)
      if (jelly) {
        const f = Math.sin(t * 3) * 0.034 + (bounce - 0.5 * m) * 0.34 + Math.min(jump, 0.4) * 0.3 - hit * 0.75
        pivot.scale.set(1 - f * 0.5, 1 + f, 1 - f * 0.5)
        if (parts.sprout) parts.sprout.rotation.z = Math.sin(t * 4) * 0.13
        if (parts.eyes) parts.eyes.scale.y = Math.max(0.05, Math.min(1, Math.abs((t % 4) - 2) * 14))
        if (parts.orbit) parts.orbit.rotation.y = t * 2
      }
      for (const s of [-1, 1]) {
        const wing = parts['wing' + s],
          arm = parts['arm' + s],
          leg = parts['scuttle' + s]
        if (wing)
          wing.rotation.z = parts.neck
            ? s * Math.sin(t * (type === 'drake' ? 4 : 1.5)) * 0.12
            : s * Math.sin(t * 25) * 0.55
        if (arm) {
          arm.rotation.x = -atk * 3 - s * gait * m * 0.45
          if (parts.shin1) {
            arm.rotation.x -= s * 0.14 + 0.03 * Math.sin(t * 2)
            arm.rotation.z = s * (0.104 + 0.032 * Math.sin(t * 2))
            arm.rotation.y = s * 0.18
          }
        }
        if (leg) leg.position.z = s * gait * m * 0.12
        for (const n of [1, -1]) {
          const limb = parts['leg' + s + ',' + n]
          if (limb) {
            limb.rotation.x = s * n * gait * m * 0.54
            const shin = parts['shin' + s]
            if (shin) {
              const bend = 0.14 + 0.76 * m * Math.max(0, s * Math.cos(t * 10))
              limb.rotation.x += s * 0.12 * (1 - m) - bend * 0.42
              limb.rotation.z = s * (0.126 - 0.078 * m)
              shin.position.set(0, -0.39, 0).applyQuaternion(limb.quaternion).add(limb.position)
              shin.rotation.set(limb.rotation.x + bend, s * 0.13, limb.rotation.z)
            }
          }
        }
      }
    },
    dispose() {
      group.removeFromParent()
      Object.values(mats).forEach((m) => m.dispose())
      if (!--data.references) {
        data.parts.forEach((p) => p.geometry.dispose())
        delete cached[type]
      }
    },
  }
}
