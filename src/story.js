import { expedition, cost, march } from './frontier.js'
import { Game, angle, dist, mob } from './game.js'
import { spells } from './catalog.js'
import { levels, floor } from './journey.js'
export const formsList = {
  gel: 'Slime',
  serpent: 'Black Serpent',
  bat: 'Giant Bat',
  centipede: 'Evil Centipede',
  spider: 'Black Spider',
  lizard: 'Armorsaurus',
  dire: 'Direwolf',
  human: 'Human',
  awakened: 'Demon Slime',
}
export const guide = {
  Light: 'हर सुनहरी चौकी पर Light दबाएँ',
  Awaken: 'नीचे Awaken दबाएँ',
  Jump: 'गोले के पास जाकर Jump करें',
  Dash: 'गोले की ओर Dash करें',
  Absorb: 'पास जाकर Absorb दबाएँ',
  Brew: 'Brew से दवा बनाएँ',
  Talk: 'पास जाकर Talk दबाएँ',
  Decode: 'मुहर के पास Decode दबाएँ',
  Pledge: 'वचन देने के लिए Pledge दबाएँ',
  Travel: 'दरवाज़े के पास Travel दबाएँ',
  Heal: 'दवा देने के लिए Heal दबाएँ',
  Name: 'नाम दें · 10 MP',
  Gather: 'सामान इकट्ठा करें',
  Survey: 'जगह का मुआयना करें',
  Build: 'यहाँ निर्माण के लिए Build दबाएँ',
  Forge: 'अयस्क से तलवार बनाएँ',
  Treaty: 'समझौते की शर्त चुनें',
  Accept: 'शिज़ु की आख़िरी इच्छा सुनें',
  Shift: 'इंसानी रूप लें',
  Found: 'राष्ट्र की स्थापना करें',
  Offer: 'शहद भेंट करें',
  Rescue: 'पास जाकर बचाएँ',
  Bind: 'ऊर्जा को बाँधें',
  Escape: 'प्रतिरूप छोड़कर निकलें',
  Focus: 'सूरज की रोशनी जुटाएँ',
  Revive: 'साथी को वापस लाएँ',
  Summon: 'दानव को बुलाएँ',
  Release: 'आज़ाद करें',
  Trade: 'बाज़ार खोलें',
  Spare: 'जीवनदान दें',
  Claim: 'मंज़िल का खज़ाना लें',
  Return: 'टेम्पेस्ट वापस जाएँ',
}
export class Story extends Game {
  constructor(data, emit) {
    super(data, emit)
    this.story = true
    if (!this.p.story) {
      Object.assign(this.p, {
        story: 2,
        flags: {},
        party: [],
        shapes: ['gel'],
        shape: 'gel',
        trade: 0,
        guard: 0,
        dragon: 'Sealed',
        floor: 0,
        cleared: 0,
      })
      this.prepare()
    }
    this.sync()
  }
  get mission() {
    if (this.p.crossing) return this.p.crossing

    if (this.p.explore) {
      if (this.stageNumber !== this.p.lv) {
        this.stageNumber = this.p.lv
        this.current = expedition(this.p.lv)
      }
      return this.current
    }
    if (this.p.cleared && !this.p.floor)
      return {
        title: 'Tempest • Home',
        verb: 'Return',
        arc: {
          number: 29,
          area: 'Tempest',
          title: 'Hero awakening',
          story: 'क्लो और हिनाता सुरक्षित हैं। नगर में लौट आए हो। Quests से नई परीक्षा शुरू कर सकते हो।',
          zone: 'forest',
        },
        x: 0,
        z: 6,
        model: 'site',
      }
    return this.p.floor ? floor(this.p.floor) : levels[this.p.lv - 1]
  }
  gain() {
    /* Story advancement is tied to objectives. */
  }
  get stage() {
    return this.p.flags?.awaken ? 2 : this.p.flags?.store ? 1 : 0
  }
  get strength() {
    return super.strength + (this.p.shape === 'human' ? Math.ceil(this.p.lv * 0.8) : 0) + this.p.guard * 5
  }
  get maxHp() {
    return super.maxHp + (this.p.guard || 0) * 30 + (this.p.shape === 'lizard' ? 55 : 0)
  }
  get xpNeed() {
    return this.p.explore ? Math.max(1000, this.p.lv) : levels.length
  }
  get range() {
    return this.stage === 2 ? 2.1 : this.p.skills.hunger ? 1.85 : 1.55
  }
  get room() {
    return this.mission.arc.area
  }
  get spellbook() {
    return this.p.flags.awaken ? 'Raphael' : 'Great Sage'
  }
  sync() {
    const p = this.p,
      m = this.mission
    p.districts ??= []
    p.tactic ??= 0
    p.training ??= 0
    p.beacon ??= 0
    this.squad = p.districts.includes(0)
      ? [-1, 1].map((side) => ({ x: p.x + side * 2, z: p.z, side, face: 0, cd: 0, attack: 0, move: 0 }))
      : []
    this.buddyPower =
      p.friend === 'Diablo' ? 1.7 : p.friend === 'Milim' ? 1.4 : p.friend === 'Benimaru' ? 1.2 : 0.7
    this.traps =
      m.floor || m.expedition
        ? [0, 1, 2].map((i) => ({
            x: Math.sin(i * 9 + (m.floor || p.lv)) * 3,
            z: m.z + 3 + i * 3,
            r: 1.2 + (((m.floor || p.lv) + i) % 3) * 0.35,
          }))
        : []
    this.pulse = 0
    this.danger = []
    this.pattern = Array.from(
      { length: m.arc.number > 20 ? 5 : 3 },
      (_, i) => (p.lv * 5 + i * i + Math.floor(p.lv / (i + 2))) % 3,
    )
    this.answer = 0
  }
  prepare() {
    const p = this.p,
      m = this.mission
    // Objective changes never alter player transform, camera or health by respawning.
    p.zone = m.arc.zone
    this.scanTime = 0
    this.dash = 0
    this.zone.enemies = []
    this.zone.herbs = []
    this.bolts = []
    if (m.count) {
      const types = {
        bat: 'bat',
        spider: 'spider',
        dire: 'shadow',
        serpent: 'bee',
        inferno: 'wolf',
        knight: 'shadow',
        demon: 'ghost',
        icewolf: 'icewolf',
      }
      for (let i = 0; i < m.count; i++) {
        const e = mob([
          m.boss ? 'guardian' : types[m.model] || 'golem',
          m.x + (i - (m.count - 1) / 2) * 2.1,
          m.z - (i % 2) * 2,
        ])
        const hp = Math.round((10 + 2 * p.lv) * (m.boss ? 12 : 3.6) * (1 + (p.floor || 0) * 0.002))
        Object.assign(e, {
          hp,
          max: hp,
          power: Math.ceil(this.maxHp * (m.boss ? 0.21 : 0.105)),
          model: m.model,
          spell: m.spell,
          title: m.title,
          weak:
            {
              inferno: 'water',
              serpent: 'water',
              dire: 'thread',
              spider: 'venom',
              lizard: 'paralyze',
              orc: 'flame',
              knight: 'sun',
              demon: 'sun',
              dragon: 'abyss',
              bat: 'sonic',
            }[m.model] || 'blackbolt',
        })
        this.zone.enemies.push(e)
      }
    }
    this.sync()
  }
  quest() {
    const m = this.mission,
      e = this.target(),
      drop = this.zone.enemies.filter((v) => !v.hp).sort((a, b) => dist(this.p, a) - dist(this.p, b))[0]
    if (m.route)
      return [m.title + ' · ' + (this.p.beacon + 1) + '/' + m.route.length, m.route[this.p.beacon], 'story']
    if (e)
      return [
        (m.boss ? 'Defeat ' : 'Fight ') +
          m.title +
          (m.count > 1 ? ' ×' + this.zone.enemies.filter((v) => v.hp).length : ''),
        e,
        m.boss ? 'boss' : 'hunt',
      ]
    if (drop) return [m.verb + ' · ' + m.title, drop, 'essence']
    return [m.title, m, 'story']
  }
  get located() {
    const [, goal] = this.quest()
    return this.p.lv <= 2 || this.scanTime > 0 || dist(this.p, goal) < (this.p.flags.sense ? 5 : 3.4)
  }
  scan() {
    this.scanTime = 6
    this.note('6 सेकंड के लिए निशान दिखेगा। खुद चलकर वहाँ पहुँचें।')
  }
  get hint() {
    if (!this.located) {
      const [, target] = this.quest()
      const delta = angle(this.p, target) - this.p.yaw
      const dx = Math.sin(delta),
        dz = Math.cos(delta)
      const direction = Math.abs(dx) > 0.55 ? (dx > 0 ? 'दाईं ओर' : 'बाईं ओर') : ''
      const depth = Math.abs(dz) > 0.55 ? (dz < 0 ? 'आगे' : 'पीछे') : ''
      return (depth + ' ' + direction).trim() + ' तलाशें · Quests में Scan'
    }

    const e = this.target()
    if (this.danger.length) return 'लाल घेरे से बचें · Jump / Dash'
    if (e) return this.p.skills[e.weak] ? 'Weakness · ' + spells[e.weak].name : 'J · Attack    Q · Magic'
    if (this.p.crossing) return 'रास्ते तक जाएँ और Travel दबाएँ'
    if (this.mission.verb === 'Return') return 'Quests में अगली मंज़िल चुनें'
    return guide[this.mission.verb]
  }
  interact() {
    const m = this.mission
    if (this.target() || ['Jump', 'Dash'].includes(m.verb)) return ''
    if (
      dist(this.p, this.quest()[1]) >
      (m.count ? this.range : m.verb === 'Awaken' ? 2 : m.verb === 'Absorb' ? 1.35 : 1.85)
    )
      return ''
    return m.verb
  }
  ai(e, dt) {
    const p = this.p
    if (!e.hp || e.type !== 'guardian') return super.ai(e, dt)
    const phase = e.hp / e.max < 0.5 ? 2 : 1
    e.special = (e.special ?? 1.1) - dt
    if (e.special <= 0 && dist(e, p) < 13) {
      e.special = phase === 2 ? 3.1 : 5.2
      const a = angle(e, p),
        fan = ['dragon', 'drake', 'inferno'].includes(e.model)
      const sweep = ['dire', 'lizard', 'knight'].includes(e.model)
      const spots = fan ? 5 : sweep ? 4 : phase + 2
      for (let i = 0; i < spots; i++) {
        const theta = a + (fan ? (i - 2) * 0.43 : (i * 2 * Math.PI) / spots)
        const reach = sweep ? 1.65 * (i + 1) : fan ? Math.max(3, dist(p, e)) : i ? 3 : 0
        const origin = fan || sweep ? e : p
        const time = 0.97 + 0.13 * i
        this.danger.push({
          x: origin.x + Math.sin(sweep ? a : theta) * reach,
          z: origin.z + Math.cos(sweep ? a : theta) * reach,
          life: time,
          duration: time,
          r: fan ? 1.9 : 1.58,
          spell: e.spell,
          damage: e.power,
        })
      }
    }
    super.ai(e, dt)
  }
  tick(dt, input) {
    if (this.dead) return
    const m = this.mission,
      p = this.p
    this.scanTime = Math.max(0, (this.scanTime || 0) - dt)
    super.tick(dt, input)
    if (!this.dead) {
      march(this, dt)
      if (p.districts.includes(1) && this.outCombat > 4)
        p.hp = Math.min(this.maxHp, p.hp + this.maxHp * 0.025 * dt)
    }
    if (this.dead) return
    if (
      (m.verb === 'Jump' && this.y > 0.15 && dist(p, m) < 2.5) ||
      (m.verb === 'Dash' && this.dash && dist(p, m) < 2.6)
    )
      this.advance()
    if (!this.target()) this.danger = []
    this.danger = this.danger.filter((spot) => {
      spot.life -= dt
      if (spot.life > 0) return true
      this.emit('enemyCast', { aim: spot, key: spot.spell })
      if (!this.dead && !p.veil && !this.iframes && this.y < 0.9 && dist(p, spot) < spot.r) {
        p.hp = Math.max(0, p.hp - Math.ceil(spot.damage * (p.armor ? 0.2 : 0.78)))
        this.iframes = 0.62
        this.hurt = 0.25
        this.outCombat = 0
        this.emit('hurt')
        if (this.dead) this.emit('dead')
      }
      return false
    })
    this.pulse += dt
    if (this.pulse >= 3) {
      this.pulse = 0
      if (!this.iframes && this.y < 0.8 && this.traps.some((t) => dist(t, p) < t.r)) {
        p.hp = Math.max(0, p.hp - Math.ceil(this.maxHp * 0.16))
        this.emit('hurt')
        if (this.dead) this.emit('dead')
      }
    }
  }
  get panel() {
    const m = this.mission
    return m.verb === 'Decode'
      ? 'runes'
      : m.verb === 'Treaty'
        ? 'treaty'
        : m.detail || ['Talk', 'Name', 'Pledge', 'Found', 'Release', 'Revive', 'Rescue'].includes(m.verb)
          ? 'dialogue'
          : ''
  }
  take() {
    if (!this.interact()) return this.note(this.hint)
    if (this.mission.verb === 'Return') return this.emit('journal')
    if (this.panel) return this.emit(this.panel)
    this.resolve()
  }
  solve(index) {
    if (this.panel !== 'runes' || !this.interact()) return false
    if (index !== this.pattern[this.answer]) {
      this.answer = 0
      this.note('क्रम टूट गया · फिर कोशिश करें')
      return false
    }
    if (++this.answer < this.pattern.length) return false
    return this.resolve()
  }
  learn(k) {
    const p = this.p
    p.skills[k] = (p.skills[k] || 0) + 1
    p.active = k
  }
  cast() {
    const old = this.p.mp
    super.cast()
    if (this.p.districts.includes(3)) this.p.mp += Math.max(0, old - this.p.mp) * 0.3
  }
  commission(i) {
    const p = this.p,
      train = i === 4
    if (!p.flags.nation || !Number.isInteger(i) || i < 0 || i > 4 || p.districts.includes(i)) return false
    if (train && (!p.districts.includes(0) || p.training >= 5)) return false
    const bill = cost(i)
    if (bill.some((v, j) => v > p.bag[j])) return false
    this.reward(bill.map((n) => -n))
    if (train) p.training++
    else p.districts.push(i)
    this.sync()
    this.emit('mission')
    this.emit('save')
    return true
  }
  // Retain the previous physical area until the player reaches an exit.
  travelFrom(previous) {
    const p = this.p,
      next = this.mission
    const districtChange = previous.arc.area !== next.arc.area
    const stairs = next.floor && previous.floor !== next.floor
    const cavePath = previous.arc.number <= 4 && next.arc.number <= 4
    if (previous.verb !== 'Travel' && !cavePath && (districtChange || stairs)) {
      const destinations = [
        { x: 0, z: -17 },
        { x: 0, z: 16 },
        { x: 3, z: 2 },
        { x: -3, z: -7 },
      ]
      const exit = destinations.filter((d) => dist(d, next) > 6).sort((a, b) => dist(b, p) - dist(a, p))[0]
      p.crossing = {
        ...exit,
        arc: previous.arc,
        title: stairs ? 'Stairs · Floor ' + next.floor : 'Road to ' + next.arc.area,
        verb: 'Travel',
        model: 'passage',
        destination: next.arc.area,
      }
    }
    this.prepare()
    this.emit(districtChange && !p.crossing ? 'zone' : 'mission')
    this.emit('save')
  }
  cross() {
    const p = this.p
    if (!p.crossing || !this.interact()) return false
    const old = p.crossing
    delete p.crossing
    this.prepare()
    this.emit(old.arc.area === this.room ? 'mission' : 'zone')
    this.emit('save')
    if (p.cleared && !p.explore && !p.floor && old.arc.number === 29) this.emit('ending')
    else if (old.arc.number !== this.mission.arc.number) this.emit('chapter')
    return true
  }
  frontier() {
    const p = this.p
    if (!p.cleared || p.floor || p.crossing) return
    const previous = this.mission
    if (p.explore) {
      p.nextStage = p.lv
      p.lv = levels.length
      p.explore = false
      p.xp = levels.length
    } else {
      p.lv = p.nextStage || 208
      p.explore = true
      p.xp = p.lv - 1
    }
    this.travelFrom(previous)
  }
  canBuild() {
    return this.mission.verb === 'Build' && !!this.interact() && super.canBuild()
  }
  fuse(k) {
    return this.p.flags.human && super.fuse(k)
  }
  resolve(choice) {
    const p = this.p,
      m = this.mission,
      f = m.effect
    if (!this.interact() || this.dead || m.verb === 'Return') return false
    if (p.crossing) return this.cross()
    if (m.route) {
      this.emit('absorb', m.route[p.beacon])
      p.beacon++
      if (p.beacon < m.route.length) {
        this.scanTime = 0
        this.emit('mission')
        this.emit('save')
        return true
      }
      p.beacon = 0
    }
    if (m.verb === 'Decode' && this.answer !== this.pattern.length) return false
    if (m.verb === 'Treaty') {
      if (!['trade', 'guard'].includes(choice)) return false
      p[choice]++
    }
    if (m.verb === 'Name') {
      if (p.mp < 10) {
        this.note('10 MP needed')
        return false
      }
      p.mp -= 10
    }
    if (m.verb === 'Build' && !super.build()) return false
    if (m.count) {
      const e = this.quest()[1]
      this.zone.enemies.splice(this.zone.enemies.indexOf(e), 1)
      this.emit(m.spare ? 'mercy' : 'absorb', e)
      this.learn(m.spell)

      if (!m.spare) {
        p.absorbed++
        if (formsList[m.model] && !p.shapes.includes(m.model)) p.shapes.push(m.model)
      }
      if (this.zone.enemies.length) {
        this.emit('mission')
        this.emit('save')
        this.note('Mastery ↑ · ' + spells[m.spell].name)
        return true
      }
    } else if (m.verb === 'Absorb' || ['human', 'awaken'].includes(f)) this.emit('absorb', m)
    if (f) p.flags[f] = true
    if (f === 'store') {
      p.dragon = 'In storage'
      p.mp = this.maxMp
    }
    if (f === 'release') p.dragon = 'Free'
    if (f === 'heal') {
      p.gathered++
      this.learn('heal')
    }
    if (f === 'ore') this.learn('armor')
    if (f === 'crystal') this.learn('mana')
    if (f === 'treat') p.flags.potion = false
    if (f === 'forge') p.flags.ore = false
    if (f === 'Milim') p.flags.honey = false
    if (f === 'revive') p.flags.souls = false
    if (f === 'summon') p.mp = this.maxMp
    if (f === 'water' || f === 'sun' || f === 'summon') this.learn(f)
    if (f === 'human') p.shapes.push('human')
    if (f === 'shift') p.shape = 'human'
    if (f === 'awaken') {
      p.shapes.push('awakened')
      p.shape = 'awakened'
      this.learn('abyss')
    }
    if (f === 'wood') this.reward([0, 25, 0])
    if (f === 'stone') this.reward([0, 0, 25])
    if (m.verb === 'Name' || ['Milim', 'Geld', 'Veldora', 'Gabiru', 'Kaijin'].includes(f)) {
      p.party.push(f)
      if (['Ranga', 'Benimaru', 'Diablo'].includes(f)) p.friend = f
    }
    if (f === 'finish') p.cleared = 1
    this.advance()
    return true
  }
  advance() {
    const m = this.mission,
      p = this.p
    if (p.districts.includes(2)) this.reward([12, 0, 0])
    if (p.explore) {
      if (m.boss) {
        p.outposts = (p.outposts || 0) + 1
        this.reward([120, 18, 12])
      }
      p.lv++
    }
    this.reward([m.floor ? 25 : 8 + p.trade * 4, 1, 1])
    if (p.floor) p.floor++
    else if (!p.cleared) p.lv++
    p.xp = p.explore ? p.lv - 1 : p.cleared ? levels.length : p.lv - 1
    p.hp = Math.min(this.maxHp, p.hp + Math.ceil(this.maxHp * 0.16))
    p.mp = Math.min(this.maxMp, p.mp + (m.verb === 'Name' ? 0 : 12))
    this.travelFrom(m)
    if (p.crossing) {
      this.note('रास्ता खोजें · पास पहुँचकर Travel दबाएँ')
      return
    }
    if (['store', 'release'].includes(m.effect)) this.emit('dragonFlight', m.effect)
    if (m.effect === 'finish') return this.emit('ending')
    if (m.arc.number !== this.mission.arc.number && !m.count && m.verb !== 'Absorb')
      return this.emit('chapter')
    const rewards = {
      store: 'Veldora · सुरक्षित',
      heal: 'Regeneration',
      ore: 'Rock Armor · Magic',
      crystal: 'Crystal Pulse · Magic',
      water: 'Water Blade · Magic',
      human: 'Mimicry · Degenerate',
      awaken: 'Raphael · Beelzebuth',
      release: 'Veldora · आज़ाद',
      nation: 'Jura Tempest Federation',
      sense: 'Magic Sense',
      name: 'Rimuru Tempest',
      potion: 'Healing potion',
      forge: 'Steel blade',
    }
    this.note((m.spell ? spells[m.spell].name : rewards[m.effect] || m.title) + '  ✓   ·   Lv. ' + p.lv)
  }
  dungeon(home = false) {
    if (!this.p.cleared || this.p.explore || this.p.crossing) return
    const previous = this.mission
    if (home) {
      this.p.resume = this.p.floor
      this.p.floor = 0
    } else this.p.floor = this.p.resume || 101
    this.travelFrom(previous)
  }
}
