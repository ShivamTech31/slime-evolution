import { realm } from './realms.js'
import { districts } from './frontier.js'
import { architecture } from './surfaces.js'
import * as T from 'three'
import { createWorld } from './world.js'
import { createActor } from './models.js'
import { prop } from './town.js'
import { forms, monsters, spells, builds, friend } from './catalog.js'
import { dist } from './game.js'

const ring = new T.RingGeometry(0.91, 1, 48).rotateX(-Math.PI / 2)
const disc = new T.CircleGeometry(1, 36).rotateX(-Math.PI / 2)
const shard = new T.OctahedronGeometry(0.13)
const ball = new T.SphereGeometry(0.23, 12, 10)
function mesh(geo, color, opacity = 1) {
  return new T.Mesh(
    geo,
    new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide }),
  )
}
function free(m) {
  m.removeFromParent()
  m.material.dispose()
}
const vec = new T.Vector3()
const labels = document.querySelector('#labels')

export class View {
  constructor(canvas, g, quality) {
    this.g = g
    this.renderer = new T.WebGLRenderer({
      antialias: quality === 'High',
      canvas,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.camera = new T.PerspectiveCamera(53, 1, 0.08, 150)
    this.scene = new T.Scene()
    this.time = 0
    this.fx = []
    this.things = []
    this.resize(quality)
    this.load()
    this.intro = g.story || g.p.gathered || g.p.absorbed ? 0 : 2.4
  }
  resize(quality) {
    this.renderer.shadowMap.enabled = quality !== 'Low'
    this.renderer.shadowMap.type = T.PCFShadowMap
    this.quality = quality
    this.camera.aspect = innerWidth / innerHeight
    this.camera.fov = this.camera.aspect < 1 ? 68 : 53
    this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        quality === 'High'
          ? 1.8
          : quality === 'Low'
            ? 0.65
            : Math.min(1.22, Math.sqrt(1300000 / (innerWidth * innerHeight))),
      ),
    )
    this.renderer.setSize(innerWidth, innerHeight, false)
  }
  cleanup() {
    this.keyLight?.shadow.dispose()
    this.keyLight = null
    this.hero = null
    this.world?.dispose()
    this.trails?.forEach(free)
    this.things.forEach((o) => o.dispose())
    this.things = []
    this.fx.forEach((f) => free(f.m))
    this.fx = []
    this.scene.clear()
    labels.replaceChildren()
  }
  load() {
    this.cleanup()
    const { g, scene } = this,
      p = g.p
    const region = realm(scene, g.room, this.quality === 'Low')
    this.world =
      region || createWorld(scene, p.zone, this.quality === 'Low', !g.story || g.room === 'Cavern Passage')
    scene.traverse((o) => {
      if (o.isDirectionalLight && !this.keyLight) this.keyLight = o
    })
    const key = this.keyLight
    if (key) {
      key.castShadow = true
      key.shadow.mapSize.set(1024, 1024)
      Object.assign(key.shadow.camera, { left: -12, right: 12, bottom: -12, top: 12, near: 0.1, far: 72 })
      key.shadow.camera.updateProjectionMatrix()
      key.shadow.normalBias = 0.024
      key.shadow.bias = -0.0003
      scene.add(key.target)
    }
    g.obstacles = [...this.world.obstacles]
    this.lamp = new T.PointLight(p.zone === 'cave' ? 0x339fff : 0xbfdfff, 7, 6)
    this.sunbeam = new T.PointLight(0xb9e3ff, 85, 17)
    this.sunbeam.position.set(-1, 6, -7)
    if (g.story) scene.add(this.lamp, this.sunbeam)
    const city = !region && architecture(scene, g)
    if (city) this.things.push(city)
    this.staticCount = this.things.length
    this.sync()
  }
  sync() {
    const { g, scene } = this,
      p = g.p
    this.trails?.forEach(free)
    this.things.splice(this.staticCount).forEach((o) => o.dispose())
    this.hero = null
    labels.replaceChildren()
    g.obstacles = [...this.world.obstacles]
    this.change()
    this.foes = g.zone.enemies.map((e) => {
      const model = this.add(createActor(e.model || e.type))
      if (e.max && e.type === 'guardian' && !['dragon', 'drake'].includes(e.model))
        model.group.scale.setScalar(1.62)
      const missile = this.shape(ball, spells[e.spell || monsters[e.type][4]].color)
      const warn = this.shape(ring, 0xff6242),
        area = this.shape(disc, 0xff3940, 0.24),
        orb = this.shape(shard, spells[e.spell || monsters[e.type][4]].color)
      const name = document.createElement('div')
      name.className = 'foe'
      name.innerHTML = '<span></span><i></i>'
      labels.append(name)
      return { model, e, warn, area, orb, name, missile }
    })
    this.herbs = g.zone.herbs.map((h) => {
      const item = this.add(prop('plant'))
      this.place(item.group, h)
      return { item, h }
    })
    this.ally = this.add(
      createActor(
        g.story
          ? {
              Ranga: 'dire',
              Diablo: 'demon',
              Benimaru: 'kijin',
              Shion: 'kijin',
              Gobta: 'goblin',
              Rigurd: 'goblin',
              Geld: 'orc',
              Veldora: 'knight',
            }[p.friend] || 'human'
          : 'goblin',
      ),
    )
    this.sites = []
    this.villagers = []
    if (p.zone === 'forest' && (!g.story || ['Tempest', 'Jura Forest'].includes(g.room)))
      for (const b of builds.slice(0, p.town)) this.build(b)
    this.indicator = this.shape(ring, 0xffdc5c)
    this.shell = this.shape(ball, 0x63eaff, 0.32)
    this.trails = new Map()
    if (g.story) this.storyScene()
  }
  storyScene() {
    const { g } = this,
      m = g.mission
    this.troops = g.squad.map((unit) => ({
      unit,
      model: this.add(createActor(unit.side === 1 ? 'knight' : 'kijin')),
    }))
    if (['Tempest', 'Jura Forest'].includes(g.room)) for (const i of g.p.districts) this.build(districts[i])
    if (m.expedition) this.scene.fog.color.set(m.arc.color)
    this.flight = null
    this.landmark = null
    this.seals = []
    this.signal = null
    this.warnings = Array.from({ length: m.boss ? 5 : 0 }, () => [
      this.shape(disc, 0xff3222, 0.29),
      this.shape(ring, 0xff6629, 0.95),
    ])
    this.pits = g.traps.map((o) => {
      const mesh = this.shape(disc, 0xff4621, 0.32)
      this.place(mesh, o, 0.13)
      return mesh
    })
    if (m.floor)
      this.scene.fog.color.set(
        [0x153c34, 0x344515, 0x541708, 0x415571, 0x221734, 0x3e332c, 0x205471, 0x3b1221, 0x252253, 0x53402b][
          Math.floor((m.floor - 1) / 10) % 10
        ],
      )
    if (m.model === 'passage') {
      const entrance = this.add(prop('passage'))
      this.place(entrance.group, m)
      return
    }
    if (m.count) return
    if (m.arc.number === 3 || m.model === 'dragon') {
      this.landmark = this.add(createActor('dragon'))
      this.place(this.landmark.group, { x: 0, z: -13 })
      for (let j = 0; j < 4; j++) {
        const band = this.shape(ring, j % 2 ? 0x61baff : 0xffdfa2, 0.63)
        this.place(band, { x: 0, z: -13 }, 1.8)
        band.scale.set(4.95, 1, 4.95)
        band.rotation.z = j * 0.78
        band.rotation.x = j * 0.42
        this.seals.push(band)
      }
    } else if (['ore', 'wood', 'relic'].includes(m.model)) {
      this.landmark = this.add(prop(m.model))
      this.place(this.landmark.group, m)
    } else if (['site', 'light', 'spring'].includes(m.model)) {
      this.signal = this.shape(
        m.model === 'spring' ? disc : shard,
        m.model === 'spring' ? 0x58cdfb : m.model === 'ore' ? 0x93adb9 : 0xffde96,
        0.8,
      )
      if (m.model === 'spring') this.signal.scale.setScalar(1.35)
      else this.signal.scale.set(1.7, 3, 1.7)
    } else if (m.model !== 'gate') {
      this.landmark = this.add(m.model === 'plant' ? prop('plant') : createActor(m.model))
      this.place(this.landmark.group, m)
    }
  }
  dragonFlight(release) {
    const actor = this.add(createActor('dragon'))
    this.flight = { actor, release, elapsed: 0 }
    this.burst(this.g.p, 0x68dfff, 'evolve')
  }
  animateMission(t, dt) {
    if (this.flight) {
      const f = this.flight
      f.elapsed += dt
      const u = Math.min(1, f.elapsed / 1.7),
        a = f.release ? Math.sin(u * Math.PI) : 1 - u * u
      const model = f.actor.group
      this.place(
        model,
        { x: this.g.p.x * (1 - a), z: this.g.p.z * (1 - a) - 13 * a },
        Math.sin(u * Math.PI) * 1.6,
      )
      model.scale.setScalar(Math.max(0.001, a))
      model.rotation.y = (1 - a) * 4
      f.actor.update(t, dt, 0, 0, 0)
      if (u >= 1) {
        this.burst(this.g.p, 0xb1ebff, 'evolve')
        model.visible = false
        this.flight = null
      }
    }
    const g = this.g,
      m = g.mission
    for (const { unit, model } of this.troops) {
      this.place(model.group, unit)
      model.group.rotation.y = unit.face
      model.update(t, dt, unit.move, unit.attack, 0)
    }
    this.place(this.lamp, g.p, 1.2 + g.y)
    this.lamp.intensity = g.p.shape === 'gel' ? 6 : 3
    if (this.landmark) {
      this.landmark.update?.(t, dt, 0, 0, 0)
      if (!this.seals.length && this.landmark.update)
        this.landmark.group.rotation.y = Math.atan2(g.p.x - m.x, g.p.z - m.z)
    }
    this.seals.forEach((b, i) => {
      b.rotation.y = t * (i % 2 ? -0.26 : 0.29)
      b.scale.x = 5 - 0.055 * Math.sin(t)
    })
    if (this.signal) {
      this.signal.visible = m.model === 'spring' || g.located
      this.place(
        this.signal,
        m.route?.[g.p.beacon] || m,
        m.model === 'spring' ? 0.09 : 1.2 + Math.sin(t * 2) * 0.1,
      )
      this.signal.rotation.y = t
    }
    this.warnings.forEach(([disk, edge], i) => {
      const danger = g.danger[i]
      disk.visible = edge.visible = !!danger
      if (!danger) return
      this.place(disk, danger, 0.11)
      this.place(edge, danger, 0.13)
      edge.scale.setScalar(danger.r)
      disk.scale.setScalar(danger.r * (1 - danger.life / danger.duration))
    })
    this.pits.forEach((b, i) => {
      b.scale.setScalar(g.traps[i].r)
      b.material.opacity = 0.12 + (0.55 * g.pulse) / 3
    })
  }
  change() {
    if (this.hero) {
      this.hero.dispose()
      this.things = this.things.filter((o) => o !== this.hero)
    }
    this.hero = this.add(
      createActor(
        this.g.story ? (this.g.p.shape === 'human' ? 'hero' : this.g.p.shape) : forms[this.g.p.form].id,
      ),
    )
  }
  build(b) {
    const item = this.add(prop(b.id))
    this.place(item.group, b)
    item.group.rotation.y = b.x > 0 ? -0.56 : 0.48
    this.sites.push({ item, b })
    if (b.id !== 'camp') {
      const model = this.add(createActor(this.g.story ? 'human' : 'goblin'))
      model.group.scale.setScalar(0.76 + this.villagers.length * 0.05)
      this.villagers.push({ model, b, phase: Math.random() * 6 })
    }
    this.g.obstacles.push({ ...b, r: b.id === 'camp' ? 1 : 1.45 })
  }
  shape(geo, col, a) {
    const m = mesh(geo, col, a)
    this.things.push({ dispose: () => free(m) })
    this.scene.add(m)
    return m
  }
  add(item) {
    this.scene.add(item.group)
    this.things.push(item)
    return item
  }
  place(m, o, h = 0) {
    m.position.set(o.x, this.world.height(o.x, o.z) + h, o.z)
  }
  project(o, h = 0) {
    vec.set(o.x, this.world.height(o.x, o.z) + h, o.z).project(this.camera)
    return {
      x: (vec.x + 1) * innerWidth * 0.5,
      y: (1 - vec.y) * innerHeight * 0.5,
      visible: vec.z < 1 && vec.z > 0 && Math.abs(vec.x) < 1 && Math.abs(vec.y) < 1,
    }
  }
  burst(o, color, kind) {
    const pull = kind === 'absorb',
      big = kind === 'evolve' || kind === 'build'
    const n = big ? 30 : pull ? 17 : 7
    for (let i = 0; i <= n; i++) {
      const m = mesh(i ? shard : ring, color),
        a = (i * Math.PI * 2) / n,
        r = (0.4 + Math.random()) * (big ? 2.2 : 1)
      this.scene.add(m)
      this.place(m, o, i ? 0.7 : 0.18)
      const from = m.position.clone(),
        dx = Math.sin(a) * r,
        dz = Math.cos(a) * r,
        dy = Math.random() * (big ? 4 : 1.4)
      this.fx.push({
        m,
        t: 0,
        d: pull ? 0.65 : big ? 1 : 0.38,
        run: (f) => {
          m.material.opacity = 1 - f * f
          if (!i) {
            m.scale.setScalar(0.4 + f * (big ? 4 : 1.6))
            return
          }
          m.scale.setScalar((1 - f * 0.65) * (big ? 1.25 : 0.69))
          m.rotation.x = f * 7
          const v = pull ? Math.sin(Math.PI * f) : f
          m.position.copy(from)
          if (pull) m.position.lerp(this.hero.group.position, f)
          m.position.x += v * dx
          m.position.z += v * dz
          m.position.y += v * dy + 0.5 * f
        },
      })
    }
  }
  draw(dt) {
    this.time += dt
    const { g, world, camera, scene, time: t } = this,
      p = g.p,
      hero = this.hero
    if (g.story) this.animateMission(t, dt)
    this.intro = Math.max(0, this.intro - dt)
    const range = Math.max(2.55, (this.distance ?? 6.15) - this.intro * 1.17),
      pitch = p.pitch
    const base = world.height(p.x, p.z)
    const cx = p.x + Math.sin(p.yaw) * range * Math.cos(pitch),
      cz = p.z + Math.cos(p.yaw) * range * Math.cos(pitch)
    const focal = base + 1.38 - Math.max(0, 6.15 - range) * 0.12 + g.y * 0.36
    camera.position.set(cx, Math.max(world.height(cx, cz) + 0.55, focal + range * Math.sin(pitch)), cz)
    camera.lookAt(p.x, focal - this.intro * 0.24, p.z)
    if (this.shot) {
      const { wide, time } = this.shot,
        goal = g.quest()[1] || p
      const dragon = g.mission.model === 'dragon'
      const focus = wide ? p : goal
      const yaw = (wide ? p.yaw : Math.atan2(p.x - goal.x, p.z - goal.z)) + 0.21 * Math.sin(time * 0.4)
      const reach = (wide ? 9 : dragon ? 8 : 4.6) + Math.exp(-time * 0.46) * 1.8
      const x = focus.x + Math.sin(yaw) * reach,
        z = focus.z + Math.cos(yaw) * reach
      const base = world.height(focus.x, focus.z)
      camera.position.set(x, base + (wide ? 4.2 : dragon ? 2.9 : 1.7), z)
      camera.lookAt(focus.x, base + (wide ? -0.28 : dragon ? 1.28 : 0.33), focus.z)
    }
    camera.updateMatrixWorld()
    this.place(hero.group, p)
    hero.group.rotation.y = p.face
    hero.update(t, dt, g.moving, g.attack, g.hurt, g.y)
    this.shell.visible = !!(p.armor || p.veil)
    if (this.shell.visible) {
      this.place(this.shell, p, 0.65 + g.y)
      this.shell.scale.setScalar(5 + Math.sin(t * 5) * 0.18)
      this.shell.material.color.set(p.veil ? 0x963aff : 0x79ceff)
    }
    const [, goal, task] = g.quest()
    this.indicator.visible = !!goal && (!g.story || g.located)
    if (goal) {
      this.place(this.indicator, goal, 0.12)
      this.indicator.scale.setScalar((task === 'boss' ? 2 : 0.92) + Math.sin(t * 4) * 0.09)
    }
    for (const { item, h } of this.herbs) {
      item.group.visible = !h.respawn
      item.group.rotation.y = t
    }
    for (const { item, b } of this.sites)
      item.group.visible = Math.hypot(b.x - cx, b.z - cz) > 2.4 || dist(p, b) > 6
    for (const { model, b, phase } of this.villagers) {
      const wave = t * 0.54 + phase
      const towardRoad = b.x < 0 ? 1 : -1
      this.place(model.group, {
        x: b.x + towardRoad * (2.75 + Math.sin(wave) * 1.15),
        z: b.z + 1.55 + Math.cos(wave * 0.65) * 0.82,
      })
      model.group.rotation.y = Math.atan2(towardRoad * Math.cos(wave), -0.42 * Math.sin(wave * 0.65))
      model.update(t + phase, dt, 0.46, 0, 0)
    }
    let i = 0
    for (const { model, e, warn, area, orb, name, missile } of this.foes) {
      const d = dist(p, e),
        living = e.hp > 0
      model.group.visible = living && d < 34
      if (model.group.visible) {
        this.place(model.group, e)
        model.group.rotation.y = e.face
        model.update(t + i++, dt, e.move, e.attack, e.hurt)
      }
      missile.visible = warn.visible = area.visible = !!e.wind
      if (e.wind) {
        const r = Math.min(1, e.wind / (e.type === 'guardian' ? 1.02 : 0.76))
        const pos = { x: e.x * r + e.aim.x * (1 - r), z: e.z * r + e.aim.z * (1 - r) }
        this.place(missile, pos, r * 1.3 + Math.sin(Math.PI * r) * 1.2)
        missile.scale.setScalar(e.type === 'guardian' ? 2 : 0.97)
        this.place(warn, e.aim, 0.12)
        this.place(area, e.aim, 0.1)
        warn.scale.setScalar(e.radius)
        area.scale.setScalar(e.radius * (1 - Math.min(e.wind, 0.94)))
      }
      orb.visible = !living && !e.respawn
      if (orb.visible) {
        this.place(orb, e, 1 + Math.sin(t * 4) * 0.16)
        orb.rotation.y = t * 3
        orb.scale.set(2.15, 3.4, 2.15)
      }
      const info = monsters[e.type]
      const pt = this.project(e, living ? (e.type === 'guardian' ? 4.7 : 2.05) : 1.7)
      name.hidden = !!e.respawn || !pt.visible || d > (e.type === 'guardian' ? 16 : 10.5)
      if (!name.hidden) {
        // Keep the enemy health bar below the chapter heading.
        if (Math.abs(pt.x - innerWidth * 0.5) < 156) pt.y = Math.max(pt.y, innerHeight < 460 ? 73 : 87)
        name.style.transform = 'translate(-50%,-100%) translate(' + pt.x + 'px,' + pt.y + 'px)'
        const str = e.max
          ? living
            ? e.title
            : g.mission.spare
              ? g.mission.verb
              : spells[e.spell].name
          : living
            ? 'Lv. ' + info[1] + '  ' + info[0]
            : spells[info[4]].name
        if (name.firstChild.textContent !== str) name.firstChild.textContent = str
        name.style.setProperty('--hp', (100 * e.hp) / (e.max || info[2]) + '%')
        name.classList.toggle('drop', !living)
      }
    }
    this.ally.group.visible = (!g.story && p.zone === 'forest') || !!p.friend
    if (this.ally.group.visible) {
      const b = p.friend ? g.buddy : friend
      this.place(this.ally.group, b)
      this.ally.group.rotation.y = b.face || 0
      this.ally.update(t, dt, b.move || 0, b.attack || 0, 0)
    }
    for (const b of g.bolts) {
      if (!this.trails.has(b)) {
        const m = mesh(ball, spells[b.key].color)
        this.scene.add(m)
        this.trails.set(b, m)
      }
      const m = this.trails.get(b)
      this.place(m, b, 0.95)
      m.lookAt(b.e.x, m.position.y, b.e.z)
      if (b.key === 'ice' || b.key === 'spark') m.scale.set(0.58, 0.58, 4.7)
      else m.scale.set(1.33, 1.33, 1.73)
    }
    for (const [b, m] of this.trails)
      if (!g.bolts.includes(b)) {
        free(m)
        this.trails.delete(b)
      }
    this.fx = this.fx.filter((f) => {
      f.t += dt
      if (f.t >= f.d) {
        free(f.m)
        return false
      }
      f.run(f.t / f.d)
      return true
    })
    world.update(t, dt, camera)
    if (this.keyLight) {
      const { x, z } = g.p
      this.keyLight.position.set(x - 12, 21, z + 8)
      this.keyLight.target.position.set(x, 0, z)
    }
    this.renderer.render(scene, camera)
  }
}
