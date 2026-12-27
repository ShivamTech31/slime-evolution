import { districts, cost, tactics, regions, expedition } from './frontier.js'
import { chapters, levels } from './journey.js'
import { formsList } from './story.js'
import { icon } from './icons.js'
import {
  monsters,
  forms,
  spells,
  builds,
  realms,
  portal,
  townNames,
  spellName,
  mastery,
  friend,
} from './catalog.js'
import { dist, angle } from './game.js'
export const $ = (id) => document.getElementById(id)
const safe = (s) => s.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
export const circle = (id, ic, text) =>
  '<button class="circle" data-do="' +
  id +
  '" title="' +
  text +
  '" aria-label="' +
  text +
  '">' +
  icon(ic) +
  '</button>'
const btn = (cmd, label, cl = 'mini', disabled = false) =>
  '<button class="' +
  cl +
  '" data-do="' +
  cmd +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  label +
  '</button>'
const line = (title, value) =>
  '<div class="row"><span>' + title + '</span><strong>' + value + '</strong></div>'
const tile = (ic, title, desc, act = '', color = '', chosen = false) =>
  '<div class="tile ' +
  (chosen ? 'chosen' : '') +
  '" style="--accent:' +
  color +
  '">' +
  icon(ic) +
  '<span><strong>' +
  title +
  '</strong><small>' +
  desc +
  '</small></span>' +
  act +
  '</div>'
const actions = (...buttons) => '<div class="actions">' + buttons.join('') + '</div>'
const resources = (arr) =>
  '<div class="resources">' +
  arr.map((v, i) => '<span>' + icon(['Coins', 'TreePine', 'Mountain'][i]) + v + '</span>').join('') +
  '</div>'
export const prefs = { sound: true, quality: 'Auto', hindi: false, distance: 6.15, sensitivity: 1 }
const tr = (en, hi) => (prefs.hindi ? hi : en)
const hints = {
  plant: ['Walk to the golden flower, then absorb it.', 'सुनहरे फूल के पास जाकर Absorb दबाएँ।'],
  hunt: [
    'Move close and hold Attack. Dodge the red circle.',
    'नज़दीक जाकर Attack दबाए रखें। लाल घेरे से बचें।',
  ],
  cast: ['Cast magic within 15 m of an enemy.', 'दुश्मन से 15 मीटर के अंदर जाकर Magic दबाएँ।'],
  essence: ['Use Absorb to learn its magic.', 'पास जाकर Absorb से इसकी शक्ति लें।'],
  gate: ['Use Travel at the glowing arch.', 'चमकते दरवाज़े के पास Travel दबाएँ।'],
  friend: ['Give the goblin a name for 10 MP.', '10 MP से गोब्लिन को नाम दें।'],
  boss: ['Use fire magic. Jump or dash out of the red circles.', 'आग से हमला करें। लाल घेरे से बाहर कूदें।'],
  town: ['Open Town to build in the clearing.', 'Town में जाकर अपनी बस्ती बनाएँ।'],
}
function hasClassic() {
  try {
    return !!localStorage.getItem('slime-adventure-1')
  } catch {
    return false
  }
}
export function home(saved) {
  $('tools').innerHTML =
    circle('sound', prefs.sound ? 'Volume2' : 'VolumeX', prefs.sound ? 'Mute' : 'Unmute') +
    circle('settings', 'Settings', 'Settings') +
    (document.fullscreenEnabled
      ? circle('full', document.fullscreenElement ? 'Minimize' : 'Maximize', 'Fullscreen')
      : '')
  $('start').innerHTML = icon('Play') + (saved?.story ? 'Continue Journey' : 'Begin Journey')
  $('classic').innerHTML = icon('Compass') + (hasClassic() ? 'Continue Free Roam' : 'Free Roam')
  $('guide').innerHTML = icon('Gamepad2') + 'How to Play'
  $('offline').innerHTML =
    icon('HardDrive') +
    (saved?.story
      ? 'Lv. ' + saved.lv + '  ·  ' + (saved.explore ? expedition(saved.lv) : levels[saved.lv - 1]).arc.area
      : 'Local save')
}
export function hud() {
  const action = (id, ic, label, key) =>
    '<button class="action" id="' +
    id +
    '" data-act="' +
    id +
    '" aria-label="' +
    label +
    '"><span>' +
    icon(ic) +
    '</span><em>' +
    label +
    '</em><kbd>' +
    key +
    '</kbd><b hidden></b></button>'
  $('hud').innerHTML = `
  <button id="stats" data-do="profile"><div id="portrait"><div class="avatar"></div><b id="level"></b></div>
    <section><strong id="form"></strong><div class="bar"><i id="hp"></i><small id="hpText"></small></div><div class="bar"><i id="mp"></i><small id="mpText"></small></div><div class="bar"><i id="xp"></i></div></section></button>
  <button id="quest" data-do="journal"><strong>✦ &nbsp; Main Quest</strong><span></span><small></small></button>
  <div id="land"><b>◆ &nbsp; Chapter I &nbsp; ◆</b><span></span></div>
  <div id="corner"><button id="bag" data-do="profile">${icon('Coins')}<span></span></button><button id="map" aria-label="World map" data-do="map"><canvas width="240" height="240" id="radar"></canvas></button>${circle('pause', 'Pause', 'Pause')}</div>
  <div id="stick"><div id="thumb"></div></div><div id="desktop"><kbd>WASD</kbd> Move <kbd>Drag</kbd> Look</div>
  <div id="dock">${btn('skills', '<span class="circle">' + icon('Sparkles') + '</span>Skills', '')}${btn('town', '<span class="circle">' + icon('Castle') + '</span>Town', '')}${btn('journal', '<span class="circle">' + icon('ScrollText') + '</span>Quests', '')}</div>
  <div id="pad">${action('attack', 'Swords', 'Attack', 'J')}${action('jump', 'ChevronsUp', 'Jump', 'Space')}${action('dash', 'Wind', 'Dash', '⇧')}${action('take', 'Orbit', 'Absorb', 'E')}${action('cast', 'Lock', 'Magic', 'Q')}${action('cycle', 'RefreshCw', '', 'R')}<span id="spell"></span></div>
  <div id="pointer">${icon('Navigation')}</div>`
  $('cycle').ariaLabel = 'Cycle spells'
}
function radar(g, goal) {
  const ctx = $('radar').getContext('2d'),
    p = g.p
  ctx.clearRect(0, 0, 240, 240)
  ctx.save()
  ctx.translate(120, 120)
  ctx.rotate(p.yaw)
  const dot = (o, c, r) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(o.x * 4, o.z * 4, r, 0, Math.PI * 2)
    ctx.fill()
  }
  dot({ x: 0, z: 0 }, p.zone === 'cave' ? '#3a5785' : '#357d66', 108)
  for (const o of g.obstacles) dot(o, '#142f4966', 4 * o.r)
  for (const e of g.zone.enemies)
    if (!e.respawn && (!g.story || g.located || dist(p, e) < 5))
      dot(e, e.hp ? '#ff8078' : '#6dfbff', e.type === 'guardian' ? 9 : 5.3)
  for (const h of g.zone.herbs) if (!h.respawn) dot(h, '#baff9a', 3.6)
  if (p.zone === 'forest') {
    if (!p.friend && !g.story) dot(friend, 'white', 6)
    for (const b of builds.slice(0, p.town)) dot(b, '#ffcf69', 6)
  }
  if (!g.story) dot(portal[p.zone], '#b894ff', 9)
  if (goal) {
    dot(goal, '#fff589', 10)
    dot(goal, '#bf7b13', 5)
  }
  ctx.translate(p.x * 4, p.z * 4)
  ctx.rotate(-p.yaw)
  ctx.beginPath()
  ctx.moveTo(0, -16)
  ctx.lineTo(10, 10)
  ctx.lineTo(0, 6)
  ctx.lineTo(-10, 10)
  ctx.closePath()
  ctx.fillStyle = 'white'
  ctx.lineWidth = 3
  ctx.strokeStyle = '#153556'
  ctx.stroke()
  ctx.fill()
  ctx.restore()
}
const put = (el, v) => {
  if (el.textContent !== String(v)) el.textContent = v
}
export function refresh(g, view) {
  const p = g.p,
    k = p.active,
    s = spells[k],
    [text, goal, type] = g.quest()
  put($('form'), g.story ? (p.flags.name ? 'Rimuru · ' : '') + formsList[p.shape] : forms[p.form].name)
  if (g.story) {
    put(
      $('quest').firstChild,
      g.spellbook + '  ·  ' + (g.mission.floor ? 'FLOOR ' + g.mission.floor : 'MISSION ' + p.lv),
    )
    put($('land').firstChild, 'CHAPTER ' + g.mission.arc.number)
  }
  put($('level'), 'Lv. ' + p.lv)
  put($('land').lastChild, g.room || realms[p.zone])
  put($('bag').lastChild, p.bag[0])
  for (const [key, v, max] of [
    ['hp', p.hp, g.maxHp],
    ['mp', p.mp, g.maxMp],
    ['xp', p.xp, g.xpNeed],
  ]) {
    $(key).style.width = (v / max) * 100 + '%'
    if (key !== 'xp') put($(key + 'Text'), Math.ceil(v) + ' / ' + max)
  }
  put(
    $('quest').children[1],
    text + (goal && (!g.story || g.located) ? '  ·  ' + Math.ceil(dist(p, goal)) + ' m' : ''),
  )
  const detail = {
    hunt: p.zone === 'cave' ? 'Attack  ·  Evolve at Lv. 10' : 'Attack  ·  Guardian at Lv. 20',
    town: 'Open Town to build',
    boss: 'Weakness  ·  Fire magic',
    cast: 'Cast magic within 15 m',
    friend: 'Name your companion',
    plant: 'Tap Absorb near the golden flower',
    essence: 'Collect the floating crystal',
    gate: 'Use Travel at the arch',
  }
  put($('quest').lastChild, g.story ? g.hint : prefs.hindi ? hints[type][1] : detail[type])
  const take = g.interact()
  $('take').classList.toggle('ready', !!take)
  put($('take').children[1], take || 'Absorb')
  $('take').ariaLabel = take || 'Absorb'
  $('cycle').hidden = Object.keys(p.skills).length < 2
  if ($('cast').dataset.key !== k) {
    $('cast').dataset.key = k
    $('cast').firstChild.innerHTML = icon(s?.icon || 'Lock')
    $('cast').firstChild.style.color = s?.color || 'white'
  }
  put($('spell'), s ? spellName(k, p.skills[k]) : '')
  for (const [id, key] of [
    ['cast', k],
    ['dash', 'dash'],
  ]) {
    const x = $(id).lastChild
    x.hidden = !p.cd[key]
    if (!x.hidden) put(x, p.cd[key].toFixed(1))
  }
  const show = !g.story || g.located
  const off = show && goal && !view.project(goal, 0.8).visible
  $('pointer').hidden = !off
  if (off) {
    const a = Math.PI - angle(p, goal) + p.yaw
    $('pointer').style.transform = 'translate(-50%,-50%) rotate(' + a + 'rad) translateY(-23vh)'
  }
  radar(g, show ? goal : null)
}
export function content(which, g, saved) {
  const p = g?.p,
    key = p?.active,
    slots = p ? Object.keys(p.skills) : []
  const buttons = (names) =>
    '<div class="tabs">' + names.map(([v, t]) => btn(v, t, v === which ? 'chosen' : '')).join('') + '</div>'
  const tabs = buttons([
    ['skills', 'My spells'],
    ['fusion', 'Fusion Lab'],
    ['book', 'Bestiary'],
  ])
  const general = buttons([
    ['profile', 'Profile'],
    ['forms', 'Evolution'],
    ['journal', 'Quests'],
    ['map', 'Map'],
  ])
  if (g?.story) {
    const m = g.mission,
      a = m.arc,
      e = g.target()
    const goal = tile('Navigation', g.quest()[0], g.hint, btn('focus', 'Scan · F'))
    const story = '<p class="narrative">' + a.story + '</p>'
    const arcTitle = 'Chapter ' + a.number + ' · ' + a.title
    const ally = btn('town', 'Companions')
    const empire = () => {
      if (!p.flags.nation) return '<p>राष्ट्र की स्थापना के बाद नए ज़िले खुलेंगे।</p>'
      const army = p.districts.includes(0)
      const buy = (i) =>
        btn(
          'commission-' + i,
          i === 4 ? 'Train' : 'Build',
          'mini',
          cost(i).some((n, k) => p.bag[k] < n),
        )
      return (
        '<h2>Tempest · ' +
        (p.outposts || 0) +
        ' outposts</h2>' +
        (army
          ? line('Training', p.training + ' / 5') +
            buttons(tactics.map((v, i) => ['tactic-' + i, (p.tactic === i ? '✓ ' : '') + v])) +
            '<p>' +
            [
              'सैनिक हर हमले पर थोड़ी देर के लिए कवच देते हैं।',
              'दोनों सैनिक आगे बढ़कर पास के दुश्मन को घेरते हैं।',
              'एक सैनिक हर चार सेकंड में 6% जीवन लौटाता है।',
            ][p.tactic] +
            '</p>' +
            (p.training < 5 ? tile('Swords', 'Squad training', resources(cost(4)), buy(4)) : '')
          : '') +
        districts
          .map((d, i) =>
            tile(
              d.icon,
              d.name,
              d.perk + (p.districts.includes(i) ? '' : resources(cost(i))),
              p.districts.includes(i) ? icon('Check') : buy(i),
            ),
          )
          .join('')
      )
    }
    const extra = () =>
      p.cleared && !p.floor && !p.crossing
        ? '<h2>Frontier · Original expansion</h2>' +
          actions(
            btn(
              'frontier',
              p.explore ? 'Return to Tempest' : 'Expedition · Lv. ' + (p.nextStage || 208),
              'gold',
            ),
          ) +
          '<details><summary>Regions</summary>' +
          regions.map((r) => line(r.area, r.start + ' – ' + (r.end === Infinity ? '∞' : r.end))).join('') +
          '</details>'
        : ''
    const progress = () =>
      chapters
        .map(
          (c) =>
            '<details ' +
            (c === a ? 'open' : '') +
            '><summary>' +
            (p.cleared || c.end < p.lv ? '✓ ' : '') +
            c.number +
            ' · ' +
            c.title +
            ' <small>Lv. ' +
            c.start +
            ' – ' +
            c.end +
            '</small></summary><p>' +
            c.story +
            '</p>' +
            levels
              .slice(c.start - 1, c.end)
              .map((l, i) =>
                line(
                  (p.cleared || p.lv > c.start + i ? '✓ ' : '') + (c.start + i) + ' · ' + l.title,
                  l.count ? 'Battle' : l.verb,
                ),
              )
              .join('') +
            '</details>',
        )
        .join('')
    switch (which) {
      case 'chapter':
        return [
          arcTitle,
          (a.number === 4
            ? line('Veldora', 'सुरक्षित · In storage')
            : a.number === 17
              ? line('Awakened', 'Raphael · Beelzebuth')
              : '') +
            story +
            goal +
            actions(btn('close', 'Continue', 'gold')),
        ]
      case 'ending':
        return [
          'Hero awakening',
          tile(
            'Crown',
            'Tempest · ' + levels.length + ' levels complete',
            'क्लो और हिनाता सुरक्षित हैं। वेल्डोरा आज़ाद है। अब अपने नगर में लौटें या भूलभुलैया में आगे बढ़ें।',
          ) +
            extra() +
            actions(btn('close', 'Return to town'), btn('endless', 'Floor 101', 'gold')),
        ]
      case 'dialogue':
        return [
          m.title,
          '<h2>' +
            arcTitle +
            '</h2><p class="narrative">' +
            (m.detail ||
              (m.verb === 'Name'
                ? m.effect + ' को नाम देने से उसकी शक्ति बढ़ेगी। वह Town में आपके दल का हिस्सा बनेगा।'
                : a.story)) +
            '</p>' +
            (m.verb === 'Name' ? line('Naming · 10 MP', Math.floor(p.mp) + ' MP') : '') +
            actions(
              btn('close', 'Back'),
              btn('resolve', m.verb === 'Talk' ? 'Continue' : m.verb, 'gold', m.verb === 'Name' && p.mp < 10),
            ),
        ]
      case 'treaty':
        return [
          m.title,
          story +
            tile(
              'Coins',
              'Trade alliance',
              'हर मिशन पर 4 अतिरिक्त सोने के सिक्के',
              btn('resolve-trade', 'Trade'),
            ) +
            tile(
              'Shield',
              'Joint defense',
              '30 अतिरिक्त HP और 5 अतिरिक्त ATK',
              btn('resolve-guard', 'Defense'),
            ),
        ]
      case 'runes': {
        const sigils = ['Droplet', 'Flame', 'Zap']
        return [
          m.title,
          '<p>बाएँ से दाएँ इसी क्रम में नीचे के चिह्न दबाएँ।</p><div class="runes">' +
            g.pattern
              .map((v, i) => '<i class="' + (i < g.answer ? 'lit' : '') + '">' + icon(sigils[v]) + '</i>')
              .join('') +
            '</div>' +
            actions(...sigils.map((s, i) => btn('rune-' + i, icon(s) + ' ' + ['Water', 'Fire', 'Storm'][i]))),
        ]
      }
      case 'journal':
      case 'map':
        return [
          'Journey',
          general +
            '<h2>' +
            arcTitle +
            '</h2>' +
            story +
            goal +
            extra() +
            (p.cleared && !p.explore && !p.crossing
              ? actions(btn('endless', p.floor ? 'Return to town' : 'Continue labyrinth', 'gold'))
              : '') +
            (e
              ? tile(
                  'Scan',
                  e.title + ' · ' + Math.ceil(e.hp) + ' HP',
                  'Weakness · ' + spells[e.weak].name + '<br>Reward · ' + spells[e.spell].name,
                  p.skills[e.weak] ? btn('equip-' + e.weak, 'Equip') : icon('Lock'),
                )
              : '') +
            '<h2>' +
            p.xp +
            ' / ' +
            g.xpNeed +
            ' complete</h2>' +
            progress(),
        ]
      case 'profile':
        return [
          'Rimuru · Lv. ' + p.lv,
          general +
            line('Current shape', formsList[p.shape]) +
            line('Analysis', g.spellbook) +
            line('Absorption', p.flags.awaken ? 'Beelzebuth' : p.skills.hunger ? 'Gluttony' : 'Predator') +
            line('Veldora', p.dragon) +
            line('Vitality', Math.ceil(p.hp) + ' / ' + g.maxHp) +
            line('Attack', g.strength) +
            line('Absorbed monsters', p.absorbed) +
            line(
              'Internal storage',
              ['potion', 'ore', 'water', 'crystal', 'honey', 'souls'].filter((k) => p.flags[k]).join(' · ') ||
                'Empty',
            ) +
            resources(p.bag) +
            actions(ally, btn('forms', 'Change form', 'gold')),
        ]
      case 'forms':
        return [
          'Mimicry',
          general +
            Object.entries(formsList)
              .map(([k, v]) =>
                tile(
                  'Orbit',
                  v,
                  {
                    human: 'Sword · stronger attacks',
                    lizard: 'Heavy shell · +55 health',
                    gel: 'Original form',
                    awakened: 'Harvest Festival',
                  }[k] || 'Monster appearance',
                  p.shape === k ? 'Active' : p.shapes.includes(k) ? btn('shape-' + k, 'Shift') : icon('Lock'),
                ),
              )
              .join(''),
        ]
      case 'town':
        return [
          p.flags.nation ? 'Jura Tempest' : townNames[p.town],
          resources(p.bag) +
            line('Trade · Defense', p.trade + ' · ' + p.guard) +
            empire() +
            '<h2>Companions</h2>' +
            (p.party
              .map((n) =>
                tile(
                  'Users',
                  n,
                  { Diablo: 'Demon · 170%', Benimaru: 'Commander · 120%', Milim: 'Calamity · 140%' }[n] ||
                    'Support · 70%',
                  p.friend === n ? 'Active' : btn('partner-' + n, 'Select'),
                ),
              )
              .join('') || '<p>पहला साथी जूरा के जंगल में मिलेगा।</p>') +
            '<h2>Settlement</h2>' +
            builds
              .map((b, i) =>
                tile(
                  b.icon,
                  b.name,
                  b.perk + (i >= p.town ? resources(b.cost) : ''),
                  i < p.town
                    ? icon('Check')
                    : g.canBuild() && p.town === i
                      ? btn('resolve', 'Build')
                      : icon('Lock'),
                ),
              )
              .join(''),
        ]
      case 'book':
        return [
          'Bestiary',
          tabs +
            levels
              .filter((l) => l.count && !l.floor)
              .map((l) =>
                tile(
                  spells[l.spell].icon,
                  l.title,
                  l.arc.area + ' · ' + spells[l.spell].name,
                  p.skills[l.spell] ? '15% resist' : icon('Lock'),
                ),
              )
              .join(''),
        ]
      case 'fusion':
        if (!p.flags.human)
          return [
            'Skill fusion',
            tabs + tile('Lock', 'Degenerate', 'शिज़ु की आख़िरी इच्छा पूरी करने पर शक्तियाँ जोड़ सकेंगे।'),
          ]
        break
    }
  }
  switch (which) {
    case 'pause':
      return [
        'Adventure paused',
        tile(
          'Compass',
          g.room || realms[p.zone],
          (g.story ? formsList[p.shape] : forms[p.form].name) + ' · Level ' + p.lv,
        ) +
          actions(btn('close', 'Resume', 'gold')) +
          actions(btn('help', 'How to Play'), btn('settings', 'Settings'), btn('home', 'Save & exit')),
      ]
    case 'settings':
      return [
        'Settings',
        line('Sound effects', btn('sound', prefs.sound ? 'On' : 'Off')) +
          line('Graphics', btn('quality', prefs.quality)) +
          line('Guide language', btn('language', prefs.hindi ? 'हिंदी' : 'English')) +
          '<label class="row">Camera distance<input type="range" id="distance" min="2.55" max="8.55" step=".15" value="' +
          prefs.distance +
          '"></label>' +
          '<label class="row">Camera speed<input type="range" id="sensitivity" min=".5" max="2" step=".1" value="' +
          prefs.sensitivity +
          '"></label>' +
          '<p>Progress is saved on this device. Clearing app data removes your adventure.</p>' +
          actions(
            ...(document.fullscreenEnabled ? [btn('full', 'Fullscreen')] : []),
            ...(!g && saved ? [btn('reset', 'New game')] : []),
            btn('close', 'Done', 'gold'),
          ),
      ]
    case 'reset':
      return [
        'Start over?',
        '<p>This will permanently replace your level ' +
          saved.lv +
          ' adventure, including your skills and town.</p>' +
          actions(btn('settings', 'Cancel'), btn('erase', 'Start fresh', 'gold')),
      ]
    case 'help':
      return [
        'How to Play',
        btn('language', prefs.hindi ? 'English' : 'हिंदी') +
          '<h2>' +
          tr(
            'Start small. Absorb everything. Become supreme.',
            'छोटी शुरुआत से सबसे शक्तिशाली स्लाइम बनें।',
          ) +
          '</h2>' +
          tile(
            'Gamepad2',
            tr('Explore', 'दुनिया में घूमें'),
            tr(
              'Move with the left stick or WASD. Drag the world to look around. Space jumps and Shift dashes.',
              'जॉयस्टिक या WASD से चलें। कैमरा घुमाने के लिए खींचें। Space से कूदें और Shift से तेज़ी से बचें।',
            ),
          ) +
          tile(
            'Swords',
            tr('Fight', 'लड़ाई'),
            tr(
              'Hold Attack or J near a monster. Run or jump out of red circles before they fill.',
              'पास जाकर Attack या J दबाए रखें। लाल घेरे से बाहर निकलें।',
            ),
          ) +
          tile(
            'Orbit',
            tr('Absorb', 'शक्ति सोखें'),
            tr(
              'Walk to a golden Moonleaf or defeated enemy. Tap Absorb or E. Absorb the same species again to improve mastery.',
              'सुनहरे फूल या हारे हुए मॉन्स्टर के पास जाकर E या Absorb दबाएँ। दोबारा सोखने से पावर बढ़ती है।',
            ),
          ) +
          tile(
            'Sparkles',
            tr('Use magic', 'जादू चलाएँ'),
            tr(
              'Tap Magic or Q to cast the latest power. R switches spells. Open Skills to equip or fuse.',
              'Magic या Q से नई शक्ति चलाएँ। R से बदलें। Skills में दो या तीन पावर मिलाएँ।',
            ),
          ) +
          tile(
            'Castle',
            tr('Grow your town', 'अपना टाउन बनाएँ'),
            tr(
              'In Journey, follow the gold marker. Use E to interact, F to briefly reveal the goal and L to see the full story. Build your first camp at level 30.',
              'सुनहरे निशान के पास E दबाएँ। F से कुछ सेकंड के लिए निशान देखें। Quests में पूरी कहानी देखें। लेवल 30 पर पहली बस्ती बनाएँ।',
            ),
          ) +
          actions(btn('close', g ? 'Back' : 'Got it', 'gold')),
      ]
    case 'profile':
      return [
        'Slime profile',
        general +
          '<div class="line"><img src="./icon-192.png" alt=""><span>' +
          forms[p.form].name +
          ' · Lv. ' +
          p.lv +
          '<small>' +
          p.xp +
          ' / ' +
          g.xpNeed +
          ' XP</small></span></div>' +
          line(
            'Health · Mana',
            Math.ceil(p.hp) + ' / ' + g.maxHp + ' HP  ·  ' + Math.ceil(p.mp) + ' / ' + g.maxMp + ' MP',
          ) +
          line('Attack · Defense', g.strength + ' ATK  ·  ' + (5 + (g.stage === 2 ? 3 : 0)) + ' DEF') +
          line('Monsters absorbed', p.absorbed) +
          line('Companion', p.friend ? safe(p.friend) : 'None') +
          '<h2>Inventory</h2>' +
          resources(p.bag),
      ]
    case 'forms':
      return [
        'Evolution',
        general +
          '<p>Switch between unlocked forms. All earned power bonuses stay active.</p>' +
          forms
            .map((f, i) =>
              tile(
                ['Sprout', 'Sparkles', 'Crown'][i],
                f.name + ' · Lv. ' + f.level,
                f.trait,
                i > g.stage ? icon('Lock') : i === p.form ? 'Active' : btn('form-' + i, 'Transform'),
                '',
                i === p.form,
              ),
            )
            .join(''),
      ]
    case 'journal': {
      const [task, , type] = g.quest()
      return [
        'The awakening',
        general +
          tile('Compass', task, tr(...hints[type])) +
          '<p>' +
          tr(
            'A new life stirs in the Birth Cave. Find the source of the forest’s unrest and give the lost monsters a home.',
            'गुफा में एक नई ज़िंदगी शुरू हुई है। जंगल के रहस्य का पता लगाएँ और भटके मॉन्स्टर्स के लिए घर बनाएँ।',
          ) +
          '</p>' +
          [
            [p.gathered, 'Absorb a Moonleaf'],
            [p.absorbed, 'Learn a monster’s magic'],
            [p.casts, 'Cast your first spell'],
            [p.lv >= 10, 'Evolve into Magical Slime'],
            [p.visited, 'Reach Emerald Forest'],
            [p.friend, 'Name the lost goblin'],
            [p.town, 'Build a camp'],
            [p.lv >= 20, 'Reach Elemental Slime'],
            [p.skills.nature, 'Absorb the Forest Guardian'],
            [p.town >= 4, 'Grow a Monster Town'],
          ]
            .map(([v, t]) => line(t, v ? icon('Check') : '○'))
            .join(''),
      ]
    }
    case 'map':
      return [
        'World map',
        general +
          tile(
            'Mountain',
            'Birth Cave · Lv. 1',
            'Gather Moonleaf and hunt five species.',
            p.zone === 'cave' ? 'Here' : '',
            '',
            p.zone === 'cave',
          ) +
          tile(
            'TreePine',
            'Emerald Forest · Lv. 10',
            'Found a settlement and challenge the Guardian.',
            p.zone === 'forest' ? 'Here' : p.lv >= 10 ? 'Open' : icon('Lock'),
            '',
            p.zone === 'forest',
          ) +
          '<p>Follow the purple marker to the gate and use Travel. Yellow marks your quest, red marks monsters and green marks Moonleaf.</p>' +
          line('Distance to gate', Math.ceil(dist(p, portal[p.zone])) + ' m') +
          actions(btn('track', 'Face gate', 'gold')),
      ]
    case 'skills':
      return [
        'Magic skills',
        tabs +
          (slots.length
            ? slots
                .map((k) => {
                  const s = spells[k]
                  return tile(
                    s.icon,
                    spellName(k, p.skills[k]) + ' · ' + s.cost + ' MP',
                    s.info +
                      ' ' +
                      s.cd +
                      's cooldown' +
                      (s.needs ? '' : ' · Mastery ' + mastery(p.skills[k]) + '/4'),
                    k === key ? 'Equipped' : btn('equip-' + k, 'Equip'),
                    s.color,
                    k === key,
                  )
                })
                .join('')
            : tile(
                'Orbit',
                'Your first spell',
                'Defeat a monster, approach its floating crystal and use Absorb to take its power.',
              )),
      ]
    case 'fusion':
      return [
        'Skill fusion',
        tabs +
          '<p>Combine learned powers into new spells. You keep the originals.</p>' +
          Object.entries(spells)
            .filter(
              ([id, s]) =>
                s.needs &&
                (g.story ? ['blaze', 'snare', 'eclipse'].includes(id) : !['blaze', 'snare'].includes(id)),
            )
            .map(([k, s]) =>
              tile(
                s.icon,
                s.name,
                s.needs.map((n) => (p.skills[n] ? '✓ ' : '') + spells[n].name).join(' + ') + '<br>' + s.info,
                p.skills[k]
                  ? 'Learned'
                  : btn('fuse-' + k, 'Fuse', 'mini', !s.needs.every((n) => p.skills[n])),
                s.color,
              ),
            )
            .join(''),
      ]
    case 'book':
      return [
        'Bestiary',
        tabs +
          Object.values(monsters)
            .map(([name, lv, , , k, w]) =>
              tile(
                spells[k].icon,
                name + ' · Lv. ' + lv,
                (lv < 10 ? 'Birth Cave' : 'Emerald Forest') +
                  ' · Weak to ' +
                  (spells[w]?.name || 'wind') +
                  '<br>' +
                  spells[k].name +
                  (p.skills[k] ? ' · 15% resistance' : ''),
                p.skills[k] ? '×' + p.skills[k] : icon('Lock'),
                spells[k].color,
              ),
            )
            .join(''),
      ]
    case 'town':
      return [
        townNames[p.town],
        resources(p.bag) +
          '<h2>' +
          [0, 2, 5, 8, 12, 18][p.town] +
          ' residents · ' +
          p.town +
          '/5 buildings</h2><p>' +
          (p.zone === 'cave'
            ? 'Reach level 10 and cross the portal to build in Emerald Forest.'
            : 'Absorb monsters and Moonleaf to collect building supplies.') +
          '</p>' +
          builds
            .map((b, i) =>
              tile(
                b.icon,
                b.name,
                b.perk + (i >= p.town ? resources(b.cost) : ''),
                i < p.town
                  ? icon('Check')
                  : i === p.town
                    ? btn('build', 'Build', 'mini', !g.canBuild())
                    : icon('Lock'),
                '',
                i === p.town,
              ),
            )
            .join(''),
      ]
    case 'friend':
      return [
        'A lost goblin',
        tile(
          'Users',
          '“Can I travel with you?”',
          'Spend 10 MP to name this goblin. Your new companion will follow you and fight nearby monsters.',
        ) +
          '<input id="name" aria-label="Companion name" value="Pip" maxlength="16" autocomplete="off">' +
          actions(btn('close', 'Later'), btn('name', 'Befriend', 'gold', p.mp < 10)),
      ]
    case 'dead':
      return [
        'Slime down',
        tile(
          'Heart',
          'Your progress is safe',
          'Return to the entrance with full health and mana. Jump or dash to dodge attacks.',
        ) + actions(btn('revive', 'Respawn', 'gold')),
      ]
    case 'win':
      return [
        'Chapter I complete',
        tile(
          'Crown',
          'Guardian of the grove',
          'You absorbed Wild Bloom and restored peace to Emerald Forest. Grow the town, master your powers and face the Guardian again.',
        ) + actions(btn('close', 'Keep exploring', 'gold')),
      ]
  }
}
