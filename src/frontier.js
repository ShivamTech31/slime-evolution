// Optional, original expeditions after the 207 story and labyrinth levels.
export const regions = [
  [
    208,
    300,
    'Borderlands',
    'The broken road',
    'forest',
    0x637964,
    'पुराने रास्ते पर चौकियाँ बुझ गई हैं। संदेशवाहकों को निकालो और पहाड़ी रास्ते फिर से खोलो।',
    ['dire', 'orc', 'knight'],
  ],
  [
    301,
    400,
    'Sunken Archive',
    'Below the aqueduct',
    'cave',
    0x124358,
    'डूबे नगर की मुहरें खोजो। जलद्वार खोलकर अभिलेख और उनके रखवाले बचाओ।',
    ['serpent', 'golem', 'lizard'],
  ],
  [
    401,
    500,
    'Ash March',
    'The glass throne',
    'cave',
    0x592b24,
    'ज्वाला के बीच से कारीगरों को निकालो। धधकते पत्थरों को छूने से पहले रास्ता देखो।',
    ['inferno', 'centipede', 'drake'],
  ],
  [
    501,
    600,
    'Iron Empire',
    'War of the passes',
    'forest',
    0x695445,
    'सेना दो दिशाओं से बढ़ रही है। अपनी टुकड़ी की लड़ाई की शैली चुनो और सीमा पर किले वापस लो।',
    ['knight', 'orc', 'kijin'],
  ],
  [
    601,
    700,
    'Underworld',
    'The ancient pact',
    'cave',
    0x431831,
    'दानवों की सभा में तीन पुराने वचन टूट गए हैं। हर दुर्ग का रक्षक हराओ और संधि चुनो।',
    ['shadow', 'demon', 'inferno'],
  ],
  [
    701,
    800,
    'Frost Range',
    'Ancient beasts',
    'forest',
    0x9aaec0,
    'बर्फ़ की दरारों से पुरानी प्रजातियाँ लौट रही हैं। उनकी शक्तियाँ सीखो और खोए हुए यात्री बचाओ।',
    ['icewolf', 'lizard', 'dragon'],
  ],
  [
    801,
    1000,
    'Starfall',
    'Cosmic ascension',
    'cave',
    0x271b57,
    'आकाश के टूटे रास्ते फिर से जोड़ो। हज़ारवें पड़ाव पर तारों के रक्षक को हराकर नया मार्ग खोलो।',
    ['drake', 'demon', 'dragon'],
  ],
  [
    1001,
    Infinity,
    'Outer worlds',
    'Infinite universe',
    'cave',
    0x183752,
    'हर यात्रा में अलग मार्ग और दुश्मन मिलेंगे। हर दसवीं चौकी पर एक रक्षक मिलेगा।',
    ['dire', 'knight', 'dragon'],
  ],
].map(([start, end, area, title, zone, color, story, foes], i) => ({
  start,
  end,
  area,
  title,
  zone,
  color,
  story,
  foes,
  number: i + 30,
}))
const powers = {
  dire: 'fang',
  orc: 'hunger',
  knight: 'barrier',
  serpent: 'venom',
  golem: 'armor',
  lizard: 'plate',
  inferno: 'flame',
  centipede: 'paralyze',
  drake: 'storm',
  kijin: 'blackbolt',
  shadow: 'shadow',
  demon: 'eclipse',
  icewolf: 'ice',
  dragon: 'rift',
}
export function expedition(lv) {
  const arc = regions.find((r) => lv >= r.start && lv <= r.end)
  const seed = (n) => Math.abs(Math.sin(lv * 78.233 + n * 19.18) * 43758.5453) % 1
  const x = seed(1) * 6 - 3,
    z = -5 - seed(2) * 11
  const boss = lv % 10 === 0
  const roster = lv > 1000 ? regions[Math.floor(seed(4) * 7)].foes : arc.foes
  const model = roster[boss ? 2 : Math.floor(seed(3) * 2)]
  const kind = lv === 208 ? 1 : lv % 10
  const step = { arc, x, z, model: 'relic', verb: 'Decode', title: 'Open the seal', expedition: true }
  if (kind === 1 || kind === 7) {
    step.route = Array.from({ length: kind === 1 ? 3 : 4 }, (_, i) => ({
      x: (i % 2 ? -1 : 1) * (1.2 + seed(i + 2) * 2),
      z: 6 - i * 6,
    }))
    return { ...step, verb: 'Light', title: 'Signal fires' }
  }
  if (kind === 3) return step
  if (kind === 5)
    return {
      ...step,
      model: 'human',
      verb: 'Rescue',
      title: 'Lost courier',
      detail: 'घायल संदेशवाहक को दल के साथ टेम्पेस्ट भेजो। उसके नक्शे पर अगली चौकी का रास्ता है।',
    }
  if (kind === 9) return { ...step, model: 'knight', verb: 'Treaty', title: 'Outpost charter' }
  return {
    ...step,
    model,
    verb: 'Absorb',
    title: (boss ? 'Warden · ' : 'Patrol · ') + model,
    spell: powers[model],
    count: boss ? 1 : 2 + Math.floor(seed(7) * 3),
    boss,
  }
}
export const districts = [
  { name: 'Barracks', icon: 'Swords', perk: 'दो सैनिक और युद्ध की रणनीति', id: 'home', x: -5, z: -4 },
  {
    name: 'Infirmary',
    icon: 'HeartPulse',
    perk: 'लड़ाई के बाद तेज़ी से जीवन लौटेगा',
    id: 'tower',
    x: 5,
    z: -7,
  },
  { name: 'Guild market', icon: 'Coins', perk: 'हर मिशन पर 12 अतिरिक्त सिक्के', id: 'camp', x: -5, z: -10 },
  { name: 'Arcane academy', icon: 'Sparkles', perk: 'जादू के बाद 30% mana वापस', id: 'forge', x: 5, z: -14 },
]
export function cost(i) {
  return [90 + 40 * i, 12 + 3 * i, 8 + 2 * i]
}
export const tactics = ['Guard', 'Assault', 'Remedy']
export function march(g, dt) {
  const p = g.p,
    foe = g.target()
  for (const soldier of g.squad) {
    const a = p.yaw,
      side = soldier.side,
      off = side === 1 ? 1.75 : -2.8
    const rush = foe && p.tactic === 1 && dist(p, foe) < 10
    const goal = rush
      ? { x: foe.x + side, z: foe.z + 0.8 }
      : { x: p.x + Math.cos(a) * off + Math.sin(a), z: p.z - Math.sin(a) * off + Math.cos(a) }
    soldier.cd = Math.max(0, soldier.cd - dt)
    soldier.attack = Math.max(0, soldier.attack - dt)
    soldier.move = dist(goal, soldier) > 0.6 ? 1 : 0
    if (dist(p, soldier) > 13) Object.assign(soldier, goal)
    if (soldier.move) {
      soldier.face = angle(soldier, goal)
      g.move(soldier, soldier.face, dt * 7)
    }
    if (soldier.cd) continue
    if (p.tactic === 2 && side === 1 && p.hp < g.maxHp) {
      p.hp = Math.min(g.maxHp, p.hp + g.maxHp * 0.06)
      soldier.cd = 4
      g.emit('magic', { ...soldier, key: 'heal' })
    } else if (foe && foe.hp && dist(foe, soldier) < (rush ? 3 : 6)) {
      soldier.face = angle(soldier, foe)
      soldier.attack = 0.4
      soldier.cd = rush ? 1.7 : 2.8
      g.hit(foe, Math.ceil(g.strength * (0.32 + 0.08 * p.training)), 'buddy')
      if (!p.tactic && side === 1) p.armor = Math.max(p.armor, 1.1)
    }
  }
}
import { dist, angle } from './game.js'
