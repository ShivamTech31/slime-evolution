import { Story } from './story.js'
import { Game, angle } from './game.js'
import { portal, spells, builds, realms } from './catalog.js'
import { $, home, prefs, hud, refresh, content, circle } from './ui.js'

let saveKey = 'slime-journey-2'
const prefKey = 'slime-settings'
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
function write(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val))
  } catch {
    note('Local storage unavailable. Your adventure can’t be saved.')
  }
}
Object.assign(prefs, read(prefKey))
let saved = read(saveKey),
  game = null,
  view = null,
  panel = '',
  timer,
  loading = false,
  last = 0,
  uiTime = 0,
  saveTime = 0
const keys = new Set(),
  joy = { x: 0, z: 0 }
let stickId,
  dragId,
  lastX,
  lastY,
  held = false
const effects = { pop: new Audio('./pop.mp3'), power: new Audio('./power.mp3') }
function sound(id) {
  if (!prefs.sound) return
  const a = effects[id]
  a.currentTime = 0
  a.volume = 0.5
  a.play().catch(() => {})
}
function note(text) {
  clearTimeout(timer)
  $('toast').textContent = text
  $('toast').hidden = false
  timer = setTimeout(() => ($('toast').hidden = true), 2750)
}
function save() {
  if (game) {
    saved = game.p
    write(saveKey, saved)
  }
}
function event(id, x) {
  switch (id) {
    case 'dialogue':
    case 'runes':
    case 'treaty':
    case 'chapter':
    case 'ending':
    case 'journal':
      refresh(game, view)
      openPanel(id)
      break
    case 'mercy':
      view.burst(x, 0xc9eeff, 'evolve')
      break
    case 'dragonFlight':
      view.dragonFlight(x === 'release')
      break
    case 'mission':
      view.sync()
      if (game.p.flags.awaken && game.mission.arc.number === 17) view.burst(game.p, 0x86baff, 'evolve')
      sound('power')
      break
    case 'save':
      save()
      break
    case 'zone':
      view.load()
      save()
      note(game.room || realms[game.p.zone])
      sound('power')
      break
    case 'note':
      note(x)
      break
    case 'evolve':
      view.change()
      view.burst(game.p, 0xffde68, id)
      note('Evolution!  ·  ' + x.name)
      break
    case 'build':
      view.build(x)
      view.burst(x, 0xffda5e, id)
      sound('power')
      break
    case 'absorb':
    case 'magic':
    case 'swing':
    case 'dash':
      view.burst(x, id === 'absorb' ? 0xffdf62 : spells[x.key]?.color || 0x78faff, id)
      sound(id === 'absorb' || id === 'magic' ? 'power' : 'pop')
      break
    case 'hit': {
      const pt = view.project(x.e, 1.5)
      if (pt.visible) {
        const label = document.createElement('b')
        label.className = 'damage'
        label.textContent = (x.weak ? '✦ ' : '') + x.amount
        label.style.cssText =
          'left:' + pt.x + 'px;top:' + pt.y + 'px;color:' + (spells[x.key]?.color || '#ffeb9f')
        $('labels').append(label)
        setTimeout(() => label.remove(), 830)
      }
      view.burst(x.e, spells[x.key]?.color || 0xffb63f, id)
      break
    }
    case 'hurt':
      $('hud').animate([{ boxShadow: 'inset 0 0 120px #ff314dbe' }, { boxShadow: 'none' }], 350)
      break
    case 'drop':
      if (game.story) {
        note(game.target() ? 'Defeat the remaining foes' : game.hint)
        break
      }
      note(
        prefs.hindi
          ? 'दुश्मन हार गया। पास जाकर Absorb दबाएँ।'
          : 'Essence ready  ·  Move closer and use Absorb',
      )
      break
    case 'enemyCast':
      view.burst(x.aim, spells[x.key].color, 'enemy')
      break
    case 'win':
    case 'dead':
    case 'friend':
      openPanel(id)
      save()
      break
  }
}
function clear() {
  keys.clear()
  stickId = dragId = null
  held = false
  joy.x = joy.z = 0
  if ($('thumb')) $('thumb').style.transform = ''
}
function openPanel(which = '') {
  clear()
  if (game?.dead) which = 'dead'
  if (which) $('toast').hidden = true
  panel = which
  const cinematic = game?.story && ['chapter', 'dialogue', 'ending'].includes(panel)
  $('overlay').classList.toggle('cinematic', !!cinematic)
  if (view) {
    view.shot =
      cinematic && panel === 'dialogue' && game.mission.verb !== 'Absorb'
        ? { time: 0, wide: panel !== 'dialogue' }
        : null
    if (!panel && game) refresh(game, view)
  }
  $('overlay').hidden = !panel
  if (!panel) {
    $('panel').replaceChildren()
    return
  }
  const [title, body] = content(panel, game, saved)
  $('panel').innerHTML =
    '<header><h1>' +
    title +
    '</h1>' +
    (panel === 'dead' ? '' : circle('close', 'X', 'Close')) +
    '</header><article>' +
    body +
    '</article>'
}
function close() {
  openPanel(game && ['help', 'settings'].includes(panel) ? 'pause' : '')
}
function startFrame(ms) {
  if (!game || !view) return
  requestAnimationFrame(startFrame)
  const dt = Math.min(0.09, (ms - last) / 1000)
  last = ms
  if (panel) {
    if (view.shot) {
      view.shot.time += dt
      view.draw(dt)
    }
    return
  }
  const x =
    joy.x +
    Number(keys.has('KeyD') || keys.has('ArrowRight')) -
    Number(keys.has('KeyA') || keys.has('ArrowLeft'))
  const z =
    joy.z +
    Number(keys.has('KeyS') || keys.has('ArrowDown')) -
    Number(keys.has('KeyW') || keys.has('ArrowUp'))
  if (x || z || held || keys.size) view.intro = 0
  if (keys.has('KeyZ')) game.p.yaw += dt * 2
  if (keys.has('KeyX')) game.p.yaw -= dt * 2
  const input = { x, z, attack: held !== false || keys.has('KeyJ') }
  for (let n = dt; n > 0 && !panel; n -= 1 / 60) game.tick(Math.min(n, 1 / 60), input)
  view.draw(dt)
  if (ms - uiTime > 60) {
    refresh(game, view)
    uiTime = ms
  }
  if (ms - saveTime > 3500) {
    save()
    saveTime = ms
  }
}
async function start(classic = false) {
  if (classic && !game && !loading) {
    saveKey = 'slime-adventure-1'
    saved = read(saveKey)
  }
  if (loading || game) return
  loading = true
  $('start').textContent = 'Opening world…'
  try {
    const { View } = await import('./scene.js')
    game = classic ? new Game(saved, event) : new Story(saved, event)
    view = new View($('game'), game, prefs.quality)
    view.distance = prefs.distance
    hud()
    setupControls()
    view.draw(0)
    refresh(game, view)
    $('home').hidden = true
    $('hud').hidden = false
    window.inGame = true
    if (game.dead) openPanel('dead')
    else if (game.story)
      note(saved ? 'Journey resumed · ' + game.room : 'सातोरु की आख़िरी याद…   Awaken दबाएँ')
    else
      note(
        saved
          ? 'Welcome back  ·  ' + realms[game.p.zone]
          : prefs.hindi
            ? 'नई ज़िंदगी शुरू हुई। पास के सुनहरे फूल को सोखें।'
            : 'A little slime awakens. Absorb the golden Moonleaf!',
      )
    sound('power')
    save()
    last = performance.now()
    requestAnimationFrame(startFrame)
  } catch (err) {
    console.error(err)
    game = null
    home(saved)
    note('3D could not start. Please use a WebGL 2 compatible browser.')
  } finally {
    loading = false
  }
}
async function command(cmd) {
  const [key, arg] = cmd.split('-'),
    p = game?.p
  if (
    [
      'settings',
      'profile',
      'pause',
      'skills',
      'fusion',
      'forms',
      'book',
      'map',
      'town',
      'journal',
      'reset',
      'help',
    ].includes(key)
  )
    return openPanel(key)
  if (key === 'classic') return start(true)
  if (key === 'start') return start()
  if (key === 'erase') {
    saved = null
    openPanel()
    return start()
  }
  if (key === 'full') {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      note('Fullscreen is unavailable')
    }
    return
  }
  if (key === 'close') return close()
  if (['sound', 'quality', 'language'].includes(key)) {
    if (key === 'sound') {
      prefs.sound = !prefs.sound
      sound('pop')
    }
    if (key === 'quality') {
      prefs.quality = { Auto: 'High', High: 'Low', Low: 'Auto' }[prefs.quality]
      view?.resize(prefs.quality)
      if (view) {
        view.load()
        view.draw(0)
      }
    }
    if (key === 'language') prefs.hindi = !prefs.hindi
    write(prefKey, prefs)
    home(saved)
    if (panel) openPanel(panel)
    return
  }
  if (!game) return
  switch (key) {
    case 'resolve':
      if (game.story) {
        openPanel()
        game.resolve(arg)
      }
      return
    case 'rune':
      if (!game.story) return
      openPanel()
      if (!game.solve(Number(arg))) openPanel('runes')
      return
    case 'focus':
      if (game.story) game.scan()
      break
    case 'frontier':
      if (game.story) {
        openPanel()
        game.frontier()
      }
      return
    case 'commission':
    case 'tactic':
      if (!game.story) return
      if (key === 'commission') game.commission(Number(arg))
      else if (['0', '1', '2'].includes(arg)) p.tactic = Number(arg)
      save()
      openPanel('town')
      return
    case 'partner':
      if (game.story && p.party.includes(arg)) {
        p.friend = arg
        game.sync()
        view.sync()
      }
      break
    case 'shape':
      if (game.story && p.shapes.includes(arg)) {
        p.shape = arg
        p.hp = Math.min(p.hp, game.maxHp)
        view.change()
        view.burst(p, 0x75d6ff, 'evolve')
      }
      break
    case 'endless':
      if (game.story) game.dungeon(!!p.floor)
      break
    case 'home':
      save()
      location.reload()
      return
    case 'revive':
      game.spawn()
      break
    case 'build':
      if (game.build()) {
        const b = builds[p.town - 1]
        if (Math.hypot(p.x - b.x, p.z - b.z) < 2.1) {
          p.x = 0
          p.z = 12
        }
        p.yaw = angle(p, b) + Math.PI
        note(b.name + ' built!')
      }
      break
    case 'form':
      p.form = Number(arg)
      view.change()
      view.burst(p, 0x96efff, 'evolve')
      sound('power')
      break
    case 'track':
      p.yaw = angle(p, portal[p.zone]) + Math.PI
      break
    case 'fuse':
      if (game.fuse(arg)) {
        sound('power')
        view.burst(p, spells[arg].color, 'evolve')
      }
      break
    case 'equip':
      p.active = arg
      note(spells[arg].name + ' equipped')
      break
    case 'name':
      if (!game.befriend($('name').value)) {
        note('Enter a name and check your mana')
        return
      }
      sound('power')
      break
  }
  save()
  openPanel()
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-do]')
  if (button && !button.disabled) command(button.dataset.do)
  else if (!panel && game && e.target.closest('#take')) game.act('take')
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'distance') {
    prefs.distance = Number(e.target.value)
    if (view) view.distance = prefs.distance
    write(prefKey, prefs)
  }
  if (e.target.id === 'sensitivity') {
    prefs.sensitivity = Number(e.target.value)
    write(prefKey, prefs)
  }
})
document.addEventListener('fullscreenchange', () => home(saved))
const shortcuts = {
  KeyB: 'town',
  KeyK: 'skills',
  KeyM: 'map',
  KeyC: 'profile',
  KeyP: 'pause',
  KeyL: 'journal',
}
const actions = {
  Space: 'jump',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyE: 'take',
  KeyQ: 'cast',
  KeyR: 'cycle',
  KeyJ: 'attack',
}
document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyF' && !panel && game?.story) {
    command('focus')
    return
  }
  if (e.code === 'Escape') {
    if (!e.repeat) {
      if (panel) close()
      else if (game) openPanel('pause')
    }
    return
  }
  if (panel || !game || e.repeat) return
  if (actions[e.code] || shortcuts[e.code] || e.code.startsWith('Arrow')) e.preventDefault()
  keys.add(e.code)
  if (actions[e.code]) game.act(actions[e.code])
  if (shortcuts[e.code]) openPanel(shortcuts[e.code])
})
document.addEventListener('keyup', (e) => keys.delete(e.code))
function setupControls() {
  const stick = $('stick')
  function steer(e) {
    const box = stick.getBoundingClientRect(),
      dx = e.clientX - box.left - box.width / 2,
      dy = e.clientY - box.top - box.height / 2
    const r = box.width * 0.36,
      max = Math.max(r, Math.hypot(dx, dy))
    joy.x = dx / max
    joy.z = dy / max
    $('thumb').style.transform = 'translate(' + joy.x * r + 'px,' + joy.z * r + 'px)'
  }
  document.addEventListener('pointerdown', (e) => {
    if (panel || !game) return
    const a = e.target.closest('[data-act]')
    if (a) {
      if (a.id === 'take') {
        view.intro = 0
        return
      }
      a.setPointerCapture(e.pointerId)
      if (a.id === 'attack') held = e.pointerId
      view.intro = 0
      game.act(a.id)
    } else if (stick.contains(e.target)) {
      stickId = e.pointerId
      stick.setPointerCapture(stickId)
      steer(e)
    } else if (e.target === $('game')) {
      dragId = e.pointerId
      lastX = e.clientX
      lastY = e.clientY
      e.target.setPointerCapture(dragId)
    }
  })
  document.addEventListener('pointermove', (e) => {
    if (panel || !game) return
    if (e.pointerId === stickId) steer(e)
    if (e.pointerId === dragId) {
      const scale = (prefs.sensitivity * 4) / Math.max(470, innerWidth)
      game.p.yaw -= (e.clientX - lastX) * scale
      game.p.pitch = Math.min(1.07, Math.max(0.04, game.p.pitch + (e.clientY - lastY) * scale))
      lastX = e.clientX
      lastY = e.clientY
    }
  })
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    document.addEventListener(ev, (e) => {
      if (e.pointerId === held) held = false
      if (e.pointerId === dragId) dragId = null
      if (e.pointerId === stickId) {
        stickId = null
        joy.x = joy.z = 0
        $('thumb').style.transform = ''
      }
    })
}
window.addEventListener('resize', () => {
  if (view) {
    view.resize(prefs.quality)
    view.draw(0)
  }
})
window.addEventListener('pagehide', save)
window.addEventListener('blur', clear)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game) {
    save()
    if (!panel) openPanel('pause')
  }
})
home(saved)
for (let i = 0; i < 51; i++) {
  const dot = document.createElement('i'),
    n = 1 + Math.random() * 2
  dot.style.cssText =
    'left:' +
    Math.random() * 99 +
    '%;top:' +
    Math.random() * 100 +
    '%;width:' +
    n +
    'px;height:' +
    n +
    'px;animation-delay:-' +
    Math.random() * 7 +
    's'
  $('motes').append(dot)
}
if (
  import.meta.env.PROD &&
  'serviceWorker' in navigator &&
  location.hostname !== 'appassets.androidplatform.net' &&
  location.protocol !== 'slime-app:'
) {
  navigator.serviceWorker.register('./sw.js').catch(() => note('Offline browser cache unavailable'))
}
