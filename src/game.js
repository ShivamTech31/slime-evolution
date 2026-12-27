import {
  forms,
  monsters,
  spells,
  builds,
  spawn,
  plants,
  portal,
  friend,
  mastery,
  spellName,
} from './catalog.js'
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const angle = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
const down = (obj, key, dt) => (obj[key] = Math.max(0, (obj[key] || 0) - dt))
const nearest = (arr, p) => arr.reduce((a, b) => (!a || dist(b, p) < dist(a, p) ? b : a), null)
const ranged = new Set(['bee', 'spider', 'fairy', 'wolf', 'icewolf', 'ghost'])
export const mob = ([type, x, z]) => ({
  type,
  x,
  z,
  home: { x, z },
  hp: monsters[type][2],
  cd: 0.5,
  wind: 0,
  respawn: 0,
  attack: 0,
  hurt: 0,
  face: 0,
  move: 0,
})
function fresh() {
  const zones = {}
  for (const key of Object.keys(spawn))
    zones[key] = { enemies: spawn[key].map(mob), herbs: plants[key].map(([x, z]) => ({ x, z, respawn: 0 })) }
  return {
    version: 1,
    zones,
    zone: 'cave',
    x: 0,
    z: 12,
    face: 0,
    yaw: 0,
    pitch: 0.32,
    lv: 1,
    xp: 0,
    hp: 100,
    mp: 50,
    bag: [0, 0, 0],
    town: 0,
    friend: '',
    harvest: 0,
    form: 0,
    skills: {},
    active: '',
    gathered: 0,
    absorbed: 0,
    casts: 0,
    visited: false,
    cd: {},
    armor: 0,
    veil: 0,
  }
}
export class Game {
  constructor(data, emit = () => {}) {
    this.p = data?.version === 1 ? data : fresh()
    this.emit = emit
    this.obstacles = []
    this.resetMotion()
  }
  resetMotion() {
    this.buddy = { ...friend, cd: 0, face: 0, attack: 0 }
    this.y = this.vy = this.dash = this.moving = this.attack = this.hurt = this.combo = this.outCombat = 0
    this.slow = 0
    this.iframes = 1
    this.bolts = []
  }
  get zone() {
    return this.p.zones[this.p.zone]
  }
  get stage() {
    return this.p.lv >= 20 ? 2 : this.p.lv >= 10 ? 1 : 0
  }
  get maxHp() {
    return 100 + (this.p.lv - 1) * 7 + (this.p.town >= 2 ? 30 : 0)
  }
  get maxMp() {
    return 50 + (this.p.lv - 1) * 3 + (this.p.town >= 5 ? 40 : 0)
  }
  get strength() {
    return 10 + (this.p.lv - 1) * 2 + (this.p.town >= 4 ? 15 : 0)
  }
  get xpNeed() {
    return 100 + Math.max(this.p.lv - 20, 0) * 12
  }
  get dead() {
    return this.p.hp <= 0
  }
  target() {
    return nearest(
      this.zone.enemies.filter((e) => e.hp > 0),
      this.p,
    )
  }
  available() {
    const p = this.p,
      e = nearest(
        this.zone.enemies.filter((e) => e.hp <= 0 && !e.respawn),
        p,
      )
    if (e && dist(p, e) < 4.6) return e
    const herb = nearest(
      this.zone.herbs.filter((h) => !h.respawn),
      p,
    )
    if (herb && dist(herb, p) < 3.5) return herb
  }
  interact() {
    if (this.available()) return 'Absorb'
    const p = this.p
    if (dist(p, portal[p.zone]) < 4) return 'Travel'
    if (p.zone === 'forest' && !p.friend && dist(p, friend) < 4.5) return 'Befriend'
    return ''
  }
  quest() {
    const p = this.p,
      cave = p.zone === 'cave',
      goal = portal[p.zone]
    const essence = nearest(
      this.zone.enemies.filter((e) => !e.hp && !e.respawn),
      p,
    )
    const enemy = this.target()
    const hunt = () =>
      essence
        ? ['Absorb ' + monsters[essence.type][0], essence, 'essence']
        : ['Defeat ' + (enemy ? monsters[enemy.type][0] : 'monsters'), enemy, 'hunt']
    if (essence && dist(p, essence) < 7) return hunt()
    if (!p.gathered && !p.absorbed)
      return [
        'Absorb a Moonleaf',
        nearest(
          this.zone.herbs.filter((e) => !e.respawn),
          p,
        ),
        'plant',
      ]
    if (!p.absorbed) return hunt()
    if (!p.casts && enemy) return ['Use ' + spellName(p.active, p.skills[p.active]), enemy, 'cast']
    if (cave) return p.lv >= 10 ? ['Enter Emerald Forest', goal, 'gate'] : hunt()
    if (!p.friend) return ['Befriend the lost goblin', friend, 'friend']
    if (!p.town && this.canBuild()) return ['Build your first camp', builds[0], 'town']
    if (p.lv < 20) return hunt()
    const boss = this.zone.enemies.at(-1)
    if (!p.skills.nature)
      return [
        boss.hp ? 'Defeat Forest Guardian' : 'Absorb Forest Guardian',
        boss,
        boss.hp ? 'boss' : 'essence',
      ]
    if (p.town < 5 && this.canBuild()) return ['Build ' + builds[p.town].name, builds[p.town], 'town']
    return hunt()
  }
  note(text) {
    this.emit('note', text)
  }
  gain(amount) {
    const p = this.p,
      stage = this.stage,
      lv = p.lv
    p.xp += amount
    while (p.xp >= this.xpNeed) {
      p.xp -= this.xpNeed
      p.lv++
    }
    if (lv !== p.lv) {
      p.hp = this.maxHp
      p.mp = this.maxMp
    }
    if (stage !== this.stage) {
      p.form = this.stage
      this.emit('evolve', forms[p.form])
    }
  }
  take() {
    const p = this.p,
      kind = this.interact(),
      e = this.available()
    if (kind === 'Travel') {
      if (p.lv < 10) return this.note('Reach level 10 to open the gate')
      p.zone = p.zone === 'forest' ? 'cave' : 'forest'
      p.visited = true
      this.spawn()
      this.emit('zone')
      return
    }
    if (kind === 'Befriend') return this.emit('friend')
    if (!e) return this.note('Move closer to a Moonleaf or a fallen enemy')
    this.emit('absorb', e)
    if (!e.type) {
      e.respawn = 55
      p.gathered++
      this.reward([6, 3, 1])
      p.hp = Math.min(this.maxHp, p.hp + 35)
      p.mp = this.maxMp
      this.note('Moonleaf  ·  +35 HP  ·  +3 wood  ·  +1 stone')
      this.gain(p.gathered === 1 ? 100 : 22)
    } else {
      const [name, lv, , , key] = monsters[e.type],
        boss = key === 'nature'
      const n = (p.skills[key] = (p.skills[key] || 0) + 1)
      p.active = key
      p.absorbed++
      this.reward(boss ? [80, 9, 9] : [15 + lv, 2, 2])
      const xp = boss ? 420 : lv < 10 ? 180 : 200
      e.respawn = boss ? 80 : 32
      this.note(
        (n === 1 ? 'Learned ' : 'Mastery ' + mastery(n) + '  ·  ') +
          spellName(key, n) +
          '  ·  +' +
          xp +
          ' XP',
      )
      this.gain(xp)
      if (boss && n === 1) this.emit('win')
    }
    this.emit('save')
  }
  reward(items) {
    items.forEach((v, i) => (this.p.bag[i] += v))
  }
  canBuild() {
    const p = this.p
    return p.zone === 'forest' && !!builds[p.town] && builds[p.town].cost.every((x, i) => p.bag[i] >= x)
  }
  build() {
    if (!this.canBuild()) return false
    const p = this.p,
      b = builds[p.town++]
    this.reward(b.cost.map((x) => -x))
    this.emit('build', b)
    return true
  }
  befriend(name) {
    const p = this.p
    if (!name.trim() || p.mp < 10 || p.friend || p.zone !== 'forest' || dist(p, friend) > 4.5) return false
    p.friend = name.trim().slice(0, 16)
    p.mp -= 10
    this.note(p.friend + ' joined your party!')
    return true
  }
  fuse(key) {
    const p = this.p
    if (p.skills[key] || !spells[key]?.needs?.every((k) => p.skills[k])) return false
    p.skills[key] = 1
    p.active = key
    this.note('Fusion learned  ·  ' + spells[key].name)
    return true
  }
  spawn() {
    Object.assign(this.p, { x: 0, z: 12, hp: this.maxHp, mp: this.maxMp, yaw: 0, face: 0 })
    this.resetMotion()
  }
  move(o, a, step) {
    o.x += Math.sin(a) * step
    o.z += Math.cos(a) * step
    for (const b of this.obstacles) {
      const d = dist(o, b)
      if (d < b.r + 0.4) {
        const dir = angle(b, o)
        o.x = b.x + Math.sin(dir) * (b.r + 0.4)
        o.z = b.z + Math.cos(dir) * (b.r + 0.4)
      }
    }
    const k = Math.max(1, Math.hypot(o.x, o.z) / 25)
    o.x /= k
    o.z /= k
  }
  hit(e, dmg, key) {
    if (e.hp <= 0) return
    const weak = key === (e.weak || monsters[e.type][5])
    const amount = Math.round(dmg * (weak ? 1.5 : 1))
    e.hp = Math.max(0, e.hp - amount)
    e.hurt = 0.22
    this.emit('hit', { e, amount, weak, key })
    if (!e.hp) {
      e.wind = e.dot = e.root = 0
      this.emit('drop', e)
    }
    return amount
  }
  strike() {
    const p = this.p
    if (p.cd.attack) return
    p.cd.attack = 0.43
    this.attack = 0.32
    p.veil = 0
    const e = this.target()
    if (e && dist(e, p) < 5) {
      p.face = angle(p, e)
      if (!this.story && dist(p, e) > 2) this.move(p, p.face, Math.min(1, dist(p, e) - 2))
    }
    this.emit('swing', p)
    if (e && dist(e, p) < (e.type === 'guardian' ? 4 : 3.25)) this.hit(e, this.strength, 'attack')
  }
  cast() {
    const p = this.p,
      k = p.active,
      s = spells[k],
      e = this.target()
    if (!s) return this.note('Absorb a monster to learn magic')
    if (p.cd[k]) return
    if (p.mp < s.cost) return this.note('Waiting for mana')
    if (s.damage && (!e || dist(e, p) > 15)) return this.note('No target within 15 m')
    p.cd[k] = s.cd
    p.mp -= s.cost
    p.casts++
    if (!s.damage) {
      if (k === 'veil') p.veil = 5
      if (k === 'barrier') {
        p.armor = 10
        this.iframes = 2
      }
      if (k === 'armor' || k === 'plate') p.armor = 6
      if (k === 'mana') p.mp = Math.min(this.maxMp, p.mp + this.maxMp * 0.35)
      if (k === 'heal') p.hp = Math.min(this.maxHp, p.hp + this.maxHp * 0.4)
      this.emit('magic', p)
      return
    }
    p.face = angle(p, e)
    const d = dist(p, e)
    if (['shadow', 'spark', 'fang', 'rift'].includes(k)) {
      if (!this.story) this.move(p, p.face, Math.max(0, d - 1.8))
      this.iframes = 0.6
    }
    const bolt = { x: p.x, z: p.z, key: k, e }
    this.bolts.push(bolt)
    this.emit('magic', bolt)
  }
  impact({ e, key: k }) {
    const p = this.p,
      s = spells[k]
    const damage =
      (s.damage + p.lv * 1.7 + (p.town >= 5 ? 20 : 0)) *
      (0.8 + mastery(p.skills[k]) * 0.2) *
      (this.stage === 2 ? 1.25 : 1)
    for (const t of this.zone.enemies) {
      if (
        !t.hp ||
        (e !== t &&
          (![
            'sonic',
            'blackbolt',
            'flame',
            'hunger',
            'sun',
            'abyss',
            'summon',
            'blaze',
            'snare',
            'nature',
            'nova',
            'storm',
            'phoenix',
            'fire',
            'venomweb',
          ].includes(k) ||
            dist(t, e) > 5))
      )
        continue
      if (['venom', 'snare', 'poison', 'venomweb'].includes(k)) {
        t.dot = 4
        t.tick = 1
      }
      if (['thread', 'snare', 'paralyze', 'web', 'ice', 'nova', 'venomweb'].includes(k))
        t.root = t.type === 'guardian' ? 1 : 3
      if (k === 'sonic') {
        t.wind = 0
        t.cd = 1.4
      }
      const n = this.hit(t, damage, k)
      if (['abyss', 'hunger', 'summon', 'drain', 'storm', 'phoenix', 'nature'].includes(k))
        p.hp = Math.min(this.maxHp, p.hp + n * 0.5)
    }
    if (k === 'phoenix') p.armor = 6
    if (k === 'eclipse') p.veil = 3
  }
  act(key) {
    if (this.dead) return
    const p = this.p
    if (key === 'jump' && !this.y && !this.vy) this.vy = 7.6
    if (key === 'dash' && !p.cd.dash) {
      this.dash = 0.19
      this.iframes = 0.36
      p.cd.dash = 1.3
      this.dir = this.moving ? p.face : p.yaw + Math.PI
      this.emit('dash', p)
    }
    if (key === 'attack') this.strike()
    if (key === 'cast') this.cast()
    if (key === 'take') this.take()
    if (key === 'cycle') {
      const keys = Object.keys(p.skills)
      if (keys.length) {
        p.active = keys[(keys.indexOf(p.active) + 1) % keys.length]
        this.note(spellName(p.active, p.skills[p.active]))
      }
    }
  }
  tick(dt, input = {}) {
    if (this.dead) return
    const p = this.p
    for (const key in p.cd) down(p.cd, key, dt)
    for (const k of ['dash', 'attack', 'hurt', 'iframes', 'slow']) down(this, k, dt)
    down(p, 'veil', dt)
    down(p, 'armor', dt)
    this.outCombat += dt
    p.mp = Math.min(this.maxMp, p.mp + dt * (this.stage ? 5 : 3.5))
    if (this.outCombat > 5) p.hp = Math.min(this.maxHp, p.hp + dt * (p.town ? 6 : 2))
    this.vy -= dt * 19
    this.y = Math.max(0, this.y + this.vy * dt)
    if (!this.y) this.vy = 0
    this.moving = Math.min(1, Math.hypot(input.x || 0, input.z || 0))
    if (this.dash) this.move(p, this.dir, dt * 23)
    else if (this.moving) {
      const a = p.yaw + Math.atan2(input.x, input.z)
      if (this.attack < 0.15) p.face = a
      this.move(p, a, dt * this.moving * (this.stage ? 6.4 : 5.3) * (this.slow ? 0.55 : 1))
    }
    if (input.attack) this.strike()
    this.bolts = this.bolts.filter((b) => {
      if (!b.e.hp) return false
      const a = angle(b, b.e)
      if (dist(b, b.e) < dt * 24 + 0.35) {
        this.impact(b)
        return false
      }
      b.x += Math.sin(a) * dt * 24
      b.z += Math.cos(a) * dt * 24
      return true
    })
    for (const h of this.zone.herbs) down(h, 'respawn', dt)
    for (const e of this.zone.enemies) this.ai(e, dt)
    if (p.friend) {
      const b = this.buddy,
        e = this.target()
      down(b, 'attack', dt)
      down(b, 'cd', dt)
      const goal = { x: p.x - 1.35 * Math.cos(p.yaw), z: p.z + 1.35 * Math.sin(p.yaw) }
      b.move = dist(b, goal) > 0.65 ? 1 : 0
      if (b.move) {
        b.face = angle(b, goal)
        this.move(b, b.face, dt * 7)
      }
      if (dist(b, p) > 7) Object.assign(b, goal)
      if (e && dist(e, p) < 5 && !b.cd) {
        b.attack = 0.45
        b.cd = 2.2
        b.face = angle(b, e)
        this.hit(e, Math.ceil(this.strength * (this.buddyPower || 0.55)), 'buddy')
      }
    }
    if (p.town >= 3 && (p.harvest += dt) >= 30) {
      this.reward([4, 2, 2])
      p.harvest = 0
      this.note('Farm harvest  ·  +2 wood  ·  +2 stone')
    }
  }
  ai(e, dt) {
    const p = this.p,
      boss = e.type === 'guardian',
      key = e.spell || monsters[e.type][4],
      isMage = ranged.has(e.type)
    if (e.respawn) {
      if (!down(e, 'respawn', dt)) {
        if (dist(e.home, p) < 6) e.respawn = 3
        else Object.assign(e, mob([e.type, e.home.x, e.home.z]))
      }
      return
    }
    if (!e.hp) return
    for (const k of ['attack', 'hurt', 'cd', 'root']) down(e, k, dt)
    if (e.dot) {
      if (!down(e, 'tick', dt)) {
        e.dot--
        e.tick = 1
        this.hit(e, 6 + this.p.lv, 'poison')
      }
      if (!e.hp) return
    }
    const d = dist(p, e)
    e.move = 0
    if (e.root) {
      e.wind = 0
      return
    }
    if (e.wind) {
      if (!down(e, 'wind', dt)) {
        e.attack = 0.35
        e.cd = boss ? 1.25 : 1.6
        this.emit('enemyCast', { aim: e.aim, key })
        if (!p.veil && !this.iframes && this.y < 1.05 && dist(p, e.aim) < e.radius) {
          const amount = Math.max(
            1,
            Math.round(
              ((e.power || monsters[e.type][3]) - (this.stage === 2 ? 5 : 2)) *
                (p.armor ? 0.25 : 1) *
                (p.skills[key] ? 0.85 : 1),
            ),
          )
          if (key === 'ice' || key === 'web') this.slow = 1.5
          if (key === 'drain' || key === 'heal')
            e.hp = Math.min(e.max || monsters[e.type][2], e.hp + amount * 0.5)
          p.hp = Math.max(0, p.hp - amount)
          this.hurt = 0.25
          this.iframes = 0.48
          this.outCombat = 0
          this.emit('hurt', amount)
          if (this.dead) this.emit('dead')
        }
      }
      return
    }
    if (d < (boss ? 7 : 5.7) && !p.veil) {
      e.face = angle(e, p)
      if (d > (boss ? 3.2 : isMage ? 3 : 1.5)) {
        e.move = 1
        this.move(e, e.face, dt * (boss ? 2.2 : 1.75))
      }
      if (!e.cd && d < (boss ? 6 : isMage ? 4.5 : 2.1)) {
        e.round = (e.round || 0) + 1
        const slam = boss && e.round % 2 === 0
        e.aim = slam ? { x: e.x, z: e.z } : { x: p.x, z: p.z }
        e.radius = slam ? 5 : boss ? 2.5 : key === 'fire' ? 2.15 : 1.6
        e.wind = boss ? 1.02 : 0.76
      }
    } else if (dist(e, e.home) > 1.4) {
      e.face = angle(e, e.home)
      e.move = 1
      this.move(e, e.face, dt * 1.3)
    }
  }
}
