// The first chapter uses tighter level milestones than the full campaign.
export const forms = [
  { id: 'slime', name: 'Little Slime', level: 1, trait: 'Absorb magic and bounce into battle.' },
  { id: 'magical', name: 'Magical Slime', level: 10, trait: 'Faster movement and mana recovery.' },
  { id: 'elemental', name: 'Elemental Slime', level: 20, trait: 'Greater spell damage and defense.' },
]
export const realms = { cave: 'Birth Cave', forest: 'Emerald Forest' }
export const portal = { cave: { x: 0, z: -23 }, forest: { x: 0, z: 23 } }
export const friend = { x: 2, z: 9 }
export const monsters = {
  bee: ['Giant Bee', 1, 30, 7, 'poison', 'wind'],
  spider: ['Giant Spider', 3, 50, 10, 'web', 'poison'],
  rabbit: ['Electric Rabbit', 4, 55, 11, 'spark', 'web'],
  bat: ['Vampire Bat', 6, 75, 12, 'drain', 'spark'],
  golem: ['Stone Golem', 8, 108, 18, 'armor', 'drain'],
  wolf: ['Fire Wolf', 10, 128, 18, 'fire', 'ice'],
  fairy: ['Healing Fairy', 11, 115, 14, 'heal', 'fire'],
  icewolf: ['Ice Wolf', 13, 153, 22, 'ice', 'fire'],
  ghost: ['Ghost', 14, 143, 20, 'veil', 'spark'],
  shadow: ['Shadow Beast', 16, 201, 26, 'shadow', 'poison'],
  guardian: ['Forest Guardian', 20, 880, 44, 'nature', 'fire'],
}
function spell(name, icon, color, cost, cd, damage, info, needs) {
  return { name, icon, color, cost, cd, damage, info, needs }
}
export const spells = {
  poison: spell('Venom Sting', 'Bug', '#b7f548', 7, 1.5, 18, 'Pierce a foe and poison it for 4 seconds.'),
  web: spell('Web Trap', 'Webhook', '#f1ddff', 8, 2.2, 16, 'Root your target for 3 seconds.'),
  spark: spell('Lightning Dash', 'Zap', '#ffdd38', 9, 1.9, 30, 'Call lightning on a target.'),
  drain: spell('Life Steal', 'HeartPulse', '#ff699b', 11, 2, 26, 'Heal for half the damage dealt.'),
  armor: spell('Rock Armor', 'Shield', '#ffaf64', 12, 8, 0, 'Reduce damage by 75% for 6 seconds.'),
  fire: spell('Fire Ball', 'Flame', '#ff793a', 10, 1.6, 41, 'Burn all enemies near the impact.'),
  heal: spell('Regeneration', 'HeartPulse', '#54ffac', 12, 6, 0, 'Recover 40% of your health.'),
  ice: spell('Ice Spear', 'Snowflake', '#6fe5ff', 10, 2.3, 36, 'Freeze your target for 3 seconds.'),
  veil: spell('Invisibility', 'Ghost', '#c2bfff', 12, 7, 0, 'Slip out of sight for 5 seconds.'),
  shadow: spell('Shadow Step', 'Moon', '#c184ff', 13, 2.5, 54, 'Strike from the shadows.'),
  nature: spell('Wild Bloom', 'Sprout', '#7dff87', 18, 3, 75, 'Vines hit a group and restore health.'),
  venomweb: spell('Venom Snare', 'Biohazard', '#a4ff46', 13, 2.5, 34, 'A poisonous web traps a group.', [
    'poison',
    'web',
  ]),
  storm: spell(
    'Thunder Fang',
    'CloudLightning',
    '#ffec78',
    15,
    2,
    44,
    'A lightning burst that steals life.',
    ['spark', 'drain'],
  ),
  nova: spell('Frostfire', 'Orbit', '#51e5ff', 18, 2.8, 70, 'Freeze and scorch nearby enemies.', [
    'ice',
    'fire',
  ]),
  eclipse: spell('Eclipse', 'Eclipse', '#e689ff', 17, 2.5, 82, 'A blast that conceals you for 3 seconds.', [
    'shadow',
    'veil',
  ]),
  phoenix: spell(
    'Phoenix Heart',
    'Bird',
    '#ff9465',
    24,
    5,
    105,
    'Burn a wide area, heal and harden your skin.',
    ['fire', 'heal', 'armor'],
  ),
}
export const builds = [
  {
    id: 'camp',
    name: 'Campfire',
    icon: 'Tent',
    cost: [25, 3, 1],
    x: -3.5,
    z: 8.5,
    perk: 'Meet your first settlers. Recover health faster.',
  },
  {
    id: 'home',
    name: 'Cottage',
    icon: 'House',
    cost: [45, 6, 3],
    x: 6,
    z: 12,
    perk: 'A home for three villagers. +30 max HP.',
  },
  {
    id: 'farm',
    name: 'Moonleaf Farm',
    icon: 'Wheat',
    cost: [65, 7, 4],
    x: -7,
    z: 14,
    perk: 'Harvest wood and stone every 30 seconds.',
  },
  {
    id: 'forge',
    name: 'Blacksmith',
    icon: 'Hammer',
    cost: [80, 6, 7],
    x: 7,
    z: 6.5,
    perk: 'Tempered weapons add 15 attack damage.',
  },
  {
    id: 'tower',
    name: 'Mage Tower',
    icon: 'Castle',
    cost: [115, 9, 8],
    x: -7.5,
    z: 5.8,
    perk: 'A town landmark. +40 max MP and spell power.',
  },
]
export const townNames = [
  'Wilderness',
  'Monster Camp',
  'Monster Village',
  'Monster Village',
  'Monster Town',
  'Slime Citadel',
]
export const spawn = {
  cave: [
    ['bee', 0, 4],
    ['spider', -4, -2],
    ['rabbit', 4, -6],
    ['bat', -2, -12],
    ['golem', 1, -18],
    ['bee', 10, 7],
    ['spider', -12, 5],
    ['rabbit', -16, -6],
    ['bat', 14, -10],
    ['golem', -11, -16],
  ],
  forest: [
    ['wolf', 0, 1],
    ['fairy', -7, 0],
    ['icewolf', 6, -6],
    ['ghost', -6, -8],
    ['shadow', 0, -12],
    ['wolf', 14, 3],
    ['icewolf', -15, 2],
    ['fairy', 12, -11],
    ['ghost', -14, -9],
    ['shadow', 16, -5],
    ['guardian', 0, -20],
  ],
}
export const plants = {
  cave: [
    [-0.6, 9.5],
    [7, 10],
    [-9, 11],
    [11, -1],
    [-7, -8],
    [8, -15],
    [-4, -19],
  ],
  forest: [
    [-1, 6],
    [12, 10],
    [-14, 7],
    [9, -2],
    [-9, -4],
    [11, -15],
    [-11, -14],
  ],
}
export const mastery = (n) => (n >= 8 ? 4 : n >= 5 ? 3 : n >= 2 ? 2 : 1)
export function spellName(id, n) {
  return id === 'fire'
    ? ['Fire Ball', 'Greater Fire Ball', 'Inferno Blast', 'Ultimate Flame'][mastery(n) - 1]
    : spells[id]?.name
}

Object.assign(spells, {
  mana: spell(
    'Crystal Pulse',
    'Sparkles',
    '#ce91ff',
    0,
    12,
    0,
    'Release stored crystal energy to restore 35% mana.',
  ),
  water: spell(
    'Water Blade',
    'Droplet',
    '#68dfff',
    6,
    1.12,
    33,
    'A high pressure cutting jet. Strong against flame.',
  ),
  venom: spell('Poison Breath', 'Biohazard', '#b8d852', 8, 1.7, 25, 'Poison the target for four ticks.'),
  sonic: spell(
    'Ultrasonic Wave',
    'Wind',
    '#e1dfff',
    10,
    1.6,
    33,
    'Stagger a group and interrupt their attacks.',
  ),
  paralyze: spell(
    'Paralysis Breath',
    'Zap',
    '#ffe774',
    10,
    2.6,
    23,
    'Stop a moving enemy for three seconds.',
  ),
  thread: spell('Steel Thread', 'Webhook', '#caecff', 9, 2, 32, 'Bind a target in sticky steel thread.'),
  plate: spell('Body Armor', 'Shield', '#dfb986', 12, 7, 0, 'Block 75% of incoming damage for six seconds.'),
  fang: spell(
    'Dire Fang',
    'Swords',
    '#f3e1d2',
    8,
    1.1,
    38,
    'Launch spectral fangs from your current position.',
  ),
  blackbolt: spell(
    'Black Lightning',
    'CloudLightning',
    '#af91ff',
    16,
    2,
    58,
    'Chain lightning through a group.',
  ),
  flame: spell('Fire Manipulation', 'Flame', '#ff7540', 15, 1.8, 63, 'Burn an area around a target.'),
  hunger: spell(
    'Gluttony',
    'Orbit',
    '#ad9bff',
    19,
    2.7,
    92,
    'Devour vitality across a group. Extends absorption range.',
  ),
  sun: spell('Megiddo', 'Star', '#fff5ab', 30, 3, 175, 'Concentrate sunlight on a group.'),
  abyss: spell('Beelzebuth', 'Eclipse', '#c8a0ff', 30, 3, 200, 'Consume the vitality of an entire group.'),
  barrier: spell('Uriel', 'Shield', '#a8eaff', 25, 10, 0, 'Ten seconds of protection and a brief immunity.'),
  summon: spell('Demon Summon', 'Moon', '#da97ff', 32, 5, 180, 'Call a demon to drain all nearby foes.'),
  rift: spell('Spatial Movement', 'Orbit', '#96facc', 16, 1.3, 132, 'Send a blade through a spatial rift.'),
  blaze: spell('Black Flame', 'Flame', '#c8aaff', 20, 2, 110, 'Consume a group in spectral fire.', [
    'flame',
    'blackbolt',
  ]),
  snare: spell('Venom Thread', 'Webhook', '#acdf73', 14, 2, 66, 'Poison and trap a group.', [
    'thread',
    'venom',
  ]),
})
