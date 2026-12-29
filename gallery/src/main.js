import { rooms } from './data.js'
import { makeArt } from './art.js'
import { makeGallery, owner, NEXT_DOOR, PREV_DOOR } from './room.js'
import { SculptureTurn } from './sculpture.js'

import { Gesture, Look, onBackdrop } from './look.js'
import { tour, walkingPace } from './route.js'
import { Walk, lap, threshold, smooth, wheelDistance, clamp, roomExit } from './walk.js'
const $ = s => document.querySelector(s)
const $$ = s => [...document.querySelectorAll(s)]
// Share the exact icon with the header without embedding the PNG twice.
$('.brand .mark').src = $('link[rel="icon"]').href
const walk = new Walk()
const look = new Look()
const collections = rooms.map(data => ({
  ...data,
  images: data.works.map((_, i) => makeArt(i, data.slug)),
  motor: new SculptureTurn(data.turnMs),
  manual: 0
}))
let views = null,
  cut = null,
  afterWalk = null
let atDoor = false,
  warmth = -1,
  phase = 0
const recenter = $('#recenter')
const current = () => selected
const serial = i => String(i + 1).padStart(2, '0')
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#' + name + '"/></svg>'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const canvas = $('#room'),
  details = $('#details'),
  info = $('#info'),
  catalog = $('#catalog'),
  tip = $('#tip')
const directory = $('#directory')
const roomToggle = $('#roomToggle')
const fromHash = () =>
  Math.max(
    0,
    rooms.findIndex(r => '#' + r.slug === location.hash)
  )
let active = fromHash(),
  works,
  images
let room = null,
  selected = 0,
  subject = 0,
  offset = 0,
  panelAnim = null,
  raf = 0
let previous = 0,
  passage = 1,
  detailAnim = null
let rotation = 0,
  rotGoal = 0,
  stride = 0,
  prevFrame = 0
let drag = null,
  mouse = null,
  over = null,
  reducedDelta = 0,
  lastWheel = 0
const discrete = () => !room || reduced.matches
function select(i) {
  if (i === selected) return
  selected = i
  label()
}

function label() {
  const i = current(),
    work = works[i]
  document.documentElement.style.setProperty('--active', work.color)
  $('#title').textContent = work.title
  $('#title').classList.toggle('long', work.title.length > 12)
  $('#role').textContent = work.role
  $('#serial').textContent = serial(i)
  $$('.markers button').forEach((button, n) => button.setAttribute('aria-current', String(n === i)))
  $('#caption').setAttribute('aria-label', work.title + ' — ' + work.role + '. View details.')
  if (!room) {
    const image = $('#fallback img')
    if (image) {
      image.src = images[i].toDataURL('image/jpeg', 0.9)
      image.title = work.title
    }
  }
}
function doorCaption(show) {
  if (atDoor === show) return
  atDoor = show
  document.body.classList.toggle('doorway', show)
  $('#view').innerHTML = show ? 'Enter room' + icon('arrow') : 'View details' + icon('external')
  if (!show) {
    label()
    return
  }
  const next = (active + 1) % rooms.length
  const data = rooms[next]
  $('#title').classList.toggle('long', data.name.length > 12)
  $('#title').textContent = data.name
  $('#role').textContent = data.category
  $('#serial').textContent = 'Room ' + serial(next)
  $('#caption').setAttribute('aria-label', 'Enter ' + data.name)
  $$('.markers button').forEach(b => b.setAttribute('aria-current', 'false'))
}
function describe() {
  const w = works[current()]
  $('#category').textContent = 'Exhibit ' + serial(current()) + ' / 05'
  $('#detailBody').innerHTML =
    '<h2 id="detailTitle">' +
    w.title +
    '</h2>' +
    '<div class="job">' +
    w.job +
    '<br>' +
    w.role +
    '</div>' +
    (w.dates ? '<div class="meta">' + w.dates + '<br>' + w.place + '</div>' : '') +
    '<p>' +
    w.description +
    '</p><a class="detail-link" href="' +
    w.link +
    '" target="_blank" rel="noopener">' +
    w.linkLabel +
    icon('external') +
    '</a>' +
    '<div class="artnote"><h3>' +
    w.label +
    '</h3><div class="meta">' +
    w.type +
    '</div><p>' +
    w.note +
    '</p></div>'
  $('#detailBody').scrollTop = 0
}
function schedule() {
  if (!raf) raf = requestAnimationFrame(frame)
}
function transition(a, b, ms) {
  return { a, b, ms: reduced.matches || !room ? 0 : ms, start: performance.now() }
}
function interpolate(tween, time) {
  const t = tween.ms ? Math.max(0, Math.min(1, (time - tween.start) / tween.ms)) : 1
  return tween.a + (tween.b - tween.a) * t * t * (3 - 2 * t)
}
function frame(time) {
  raf = 0
  const dt = clamp(prevFrame ? time - prevFrame : 16, 1, 66)
  prevFrame = time
  const prev = walk.position
  walk.tick(time, drag?.mode === 'walk')
  const delta = walk.position - prev
  // Keep the small walking sway in phase when the room coordinate changes.
  phase += clamp(delta * 2 * Math.PI * (9 / lap), -dt * 0.008, dt * 0.008)
  const distance = Math.abs(delta)
  const exit = roomExit(walk.position)
  if (exit) {
    walk.shift(-exit * lap)
    cut = null
    installRoom(1 - active, exit > 0 ? 0 : 4)
    saveLocation()
  }
  if (cut && walk.position <= cut.at && !walk.ease) cut = null
  const fromDoor = Math.min(threshold - walk.position, walk.position + lap - threshold)
  const blend = smooth(clamp(fromDoor / 0.3, 0, 1))
  const tone = 0.5 + (active - 0.5) * blend
  if (warmth !== tone) {
    warmth = tone
    $('#atmosphere').style.setProperty('--warmth', tone)
  }
  if (!walk.moving && afterWalk) {
    const resume = afterWalk
    afterWalk = null
    resume()
  }
  const rate = discrete() ? 0 : Math.min(1, (distance * 1150) / dt)
  const approach = (a, b, tau = 88) =>
    Math.abs(a - b) < 0.002 || discrete() ? b : b + (a - b) * Math.exp(-dt / tau)
  stride = approach(stride, rate, 112)
  if (detailAnim) {
    passage = interpolate(detailAnim, time)
    if (time >= detailAnim.start + detailAnim.ms) {
      passage = 1
      detailAnim = null
    }
  }
  if (panelAnim) {
    offset = interpolate(panelAnim, time)
    if (time >= panelAnim.start + panelAnim.ms) {
      offset = panelAnim.b
      panelAnim = null
    }
  }

  look.tick(dt)
  const hideCenter = !room || !look.active
  if (recenter.hidden !== hideCenter) recenter.hidden = hideCenter
  rotation = approach(rotation, rotGoal, 64)
  const turning =
    !discrete() && drag?.mode !== 'rotate' && !document.hidden && !directory.open && !info.open
  collections[active].manual = rotation
  collections.forEach(({ motor, manual }, i) => {
    const running = turning || (i !== active && drag?.mode === 'rotate' && !discrete())
    views?.[i].setTurn(motor.tick(time, running) + manual)
  })
  let visible = false
  if (catalog.hidden && room) {
    visible = room.draw(walk.position, offset, look, cut, subject, stride, previous, passage, phase)
    if (!details.open && !offset) {
      doorCaption(walk.position > 4.32 || (!!cut && walk.position > cut.at))
      const item = room.nearest()
      if (!atDoor && item != null) select(owner(item))
      // Recheck a stationary mouse once the camera finishes moving.
      if (mouse && over === null) updateHover()
    }
  }
  if (
    (turning && visible) ||
    look.returning ||
    walk.moving ||
    detailAnim ||
    panelAnim ||
    stride !== 0 ||
    rotation !== rotGoal
  )
    schedule()
  else prevFrame = 0
}
function hideTip() {
  tip.classList.remove('show')
  over = null
  canvas.style.cursor = ''
}
function resetPointer() {
  mouse = null
  hideTip()
}
function showGestureHint() {
  if (
    !room ||
    !matchMedia('(pointer: coarse), (max-width: 540px), (max-width: 940px) and (max-height: 500px)')
      .matches
  )
    return
  if (document.hidden) {
    document.addEventListener('visibilitychange', showGestureHint, { once: true })
    return
  }
  const key = 'gallery.gestures'
  try {
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, 'seen')
  } catch {
    // Storage can be blocked. The hint will still show just once on this page.
  }
  const hint = $('#gestureHint')
  hint.hidden = false
  const events = ['pointerdown', 'keydown', 'wheel', 'hashchange']
  const timer = setTimeout(dismissHint, 8000)
  function dismissHint() {
    clearTimeout(timer)
    hint.classList.add('dismissed')
    for (const event of events) window.removeEventListener(event, dismissHint, true)
  }
  for (const event of events) {
    window.addEventListener(event, dismissHint, { capture: true, passive: true })
  }
}
function moveBy(delta) {
  if (!delta) return
  if (!drag) hideTip()
  afterWalk = null
  walk.move(delta)
  schedule()
}
function goTo(i, instant = false, onArrival = null) {
  cancelDrag()
  resetPointer()
  look.center(instant || discrete() || details.open)
  afterWalk = null
  if (cut && !instant && !discrete() && walk.position > cut.at) {
    walk.go(cut.at)
    afterWalk = () => {
      cut = null
      goTo(i, false, onArrival)
    }
    schedule()
    return
  }
  cut = null
  doorCaption(false)
  walk.go(i, instant || discrete() || details.open)
  if (!walk.ease) select(i)
  afterWalk = onArrival
  if (details.open) {
    previous = subject
    passage = 0
    detailAnim = transition(0, 1, 880)
    subject = i
    describe()
  }
  schedule()
}
function step(dir) {
  if (atDoor || (walk.ease && walk.target >= lap)) {
    if (dir > 0) enterRoom(active + 1)
    else goTo(cut ? Math.round(cut.at) : 4)
    return
  }
  if (walk.position < -0.04 && dir > 0) return goTo(0)
  const target = walk.ease ? clamp(Math.round(walk.target), 0, works.length - 1) : current()
  const next = target + dir
  if (next < 0 || next >= works.length) enterRoom(active + dir, dir > 0 ? 0 : 4, details.open)
  else goTo(next)
}
function inspect(i) {
  if (i === PREV_DOOR) return enterRoom(active - 1, 4)
  if (i === NEXT_DOOR || (atDoor && i == null)) return enterRoom(active + 1)
  if (atDoor || walk.position < -0.05) {
    const item = i ?? 0
    goTo(owner(item), false, () => inspect(item))
    return
  }
  if (i == null) {
    const visible = room?.nearest()
    i = owner(visible) === current() ? visible : current()
  }
  if (details.open) return
  cancelDrag()
  look.returning = null
  resetPointer()
  walk.stop()
  afterWalk = null
  subject = previous = i
  passage = 1
  detailAnim = null
  select(owner(i))
  describe()
  panelAnim = transition(offset, 1, 680)
  document.body.classList.add('inspecting')
  details.showModal()
  schedule()
}
function dismiss() {
  details.close()
  panelAnim = transition(offset, 0, 540)
  document.body.classList.remove('inspecting')
  schedule()
}
function list(on) {
  if (on) {
    cancelDrag()
    walk.stop()
    afterWalk = null
    if (room && !collections[active].thumbnail) {
      room.draw(0, 0, { yaw: 0, pitch: 0 })
      const { left, top, size } = room.sculptureCrop()
      const preview = document.createElement('canvas')
      preview.width = preview.height = 220
      preview.getContext('2d').drawImage(canvas, left, top, size, size, 0, 0, 220, 220)
      collections[active].thumbnail = preview.toDataURL('image/jpeg', 0.95)
      $('.row img').src = collections[active].thumbnail
    }
  }
  catalog.hidden = !on
  document.body.classList.toggle('listing', on)
  $('#listToggle').setAttribute('aria-expanded', String(on))
  $('#listToggle').innerHTML =
    icon(on ? 'cube' : 'listIcon') + '<span>' + (on ? 'Gallery view' : 'List view') + '</span>'
  $('footer').inert = on
  resetPointer()
  if (on) catalog.scrollTop = 0
  else schedule()
}
function populate() {
  $('.markers').replaceChildren()
  $('#rows').replaceChildren()
  for (const [i, w] of works.entries()) {
    const marker = document.createElement('button')
    marker.title = w.title + ' · ' + w.role
    marker.setAttribute('aria-label', 'Go to ' + marker.title)
    marker.addEventListener('click', () => goTo(i))
    $('.markers').append(marker)
    const row = document.createElement('button')
    row.className = 'row'
    row.innerHTML =
      '<span class="row-num">' +
      serial(i) +
      '</span><img alt="" src="' +
      ((i === 0 && collections[active].thumbnail) || collections[active].thumbs[i]) +
      '"><span class="row-name">' +
      w.title +
      '<span class="row-role">' +
      w.role +
      '</span></span><span class="row-date">' +
      (w.dates || w.job) +
      '</span>' +
      icon('external')
    row.addEventListener('click', () => {
      list(false)
      goTo(i, true)
      $('#view').focus({ preventScroll: true })
      inspect(i)
    })
    $('#rows').append(row)
  }
}
$$('.prev').forEach(btn => (btn.onclick = () => step(-1)))
$$('.next').forEach(btn => (btn.onclick = () => step(1)))
$('#view').onclick = $('#caption').onclick = () => inspect()
function centerView() {
  cancelDrag()
  resetPointer()
  look.center(discrete())
  schedule()
}
recenter.onclick = centerView
$('#entrance').onclick = () => {
  list(false)
  goTo(0)
}
$('#listToggle').onclick = () => list(catalog.hidden)
$('#about').onclick = () => {
  cancelDrag()
  resetPointer()
  walk.stop()
  afterWalk = null
  info.showModal()
  schedule()
}
$('#dismiss').onclick = dismiss
$('#closeInfo').onclick = () => info.close()
details.addEventListener('cancel', e => {
  e.preventDefault()
  dismiss()
})
for (const dialog of [details, info, directory]) {
  onBackdrop(dialog, () => (dialog === details ? dismiss() : dialog.close()))
}
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || info.open || directory.open) return
  if (!details.open && !e.repeat && rooms[Number(e.key) - 1]) {
    enterRoom(Number(e.key) - 1)
    return
  }
  if (!catalog.hidden) {
    if (e.key === 'Escape') {
      list(false)
      $('#listToggle').focus()
    }
    return
  }
  if (e.key === 'Escape' && !details.open) centerView()
  if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
    if (details.open && ['ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    if (!e.repeat) step(['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1)
  }
  if (!details.open && e.key === 'Enter' && !e.target.closest('button,a')) inspect()
})
addEventListener(
  'wheel',
  e => {
    if (!catalog.hidden || details.open || info.open || directory.open || e.ctrlKey) return
    e.preventDefault()
    const amount = wheelDistance(e, innerHeight)
    if (amount) scrollByDistance(amount)
  },
  { passive: false }
)
function scrollByDistance(amount) {
  if (drag && drag.item >= 0) {
    drag.cancelHold()
    drag.item = -1
    hideTip()
  }
  if (discrete()) {
    const now = performance.now()
    if (now - lastWheel > 170 || amount * reducedDelta < 0) reducedDelta = 0
    lastWheel = now
    const small = Math.abs(reducedDelta) < 0.032
    reducedDelta += amount
    if (small && Math.abs(reducedDelta) >= 0.032) {
      // Reduced motion advances the route in whole steps without
      // resetting the direction the visitor chose to look.
      if (room) {
        const next = Math.round(walk.position) + Math.sign(amount)
        if (next < 0 || next >= works.length) {
          enterRoom(active + Math.sign(amount), next < 0 ? 4 : 0)
          return
        }
        walk.go(next, true)
        hideTip()
        schedule()
      } else step(Math.sign(amount))
    }
  } else moveBy(amount)
}
function startGesture(e) {
  if (e.button !== 0 || details.open || info.open || directory.open || !catalog.hidden) return
  if (drag) {
    if (!drag.touch || e.pointerType !== 'touch' || drag.points.size !== 1) return
    drag.add(e)
  } else {
    if (!e.isPrimary) return
    const item = room ? room.pick(e.clientX, e.clientY, e.pointerType === 'touch') : current()
    drag = new Gesture(e, item)
    if (owner(item) != null) drag.startHold(showLabel)
  }
  e.currentTarget.setPointerCapture(e.pointerId)
  resetPointer()
}
function trackDrag(e) {
  const change = drag?.move(e)
  if (!change) return
  if (over !== null) hideTip()
  if (!room) return
  const { mode, dx, dy } = change
  canvas.style.cursor = 'grabbing'
  if (mode === 'look') {
    look.drag(dx, dy, room.lens, canvas.clientHeight)
  } else if (mode === 'rotate') {
    rotGoal += dx * (drag.touch ? 0.017 : 0.009)
  } else {
    const delta = drag.horizontal ? -dx : -dy
    if (delta) scrollByDistance(delta / clamp(innerHeight * 0.7, 360, 720))
  }
  schedule()
}
function placeAbove(anchor, finger) {
  if (finger) {
    // Edge prints can be narrower than the label. Keep the pointer aligned
    // with the print and leave enough space above the fingertip to read it.
    const x = anchor?.x ?? finger.x
    const left = clamp(x - tip.offsetWidth / 2, 10, innerWidth - tip.offsetWidth - 10)
    const bottom = Math.min((anchor?.y ?? Infinity) - 16, finger.y - 48)
    const top = bottom - tip.offsetHeight
    tip.style.left = Math.round(left) + 'px'
    tip.style.top = Math.round(top >= 10 ? top : finger.y + 48) + 'px'
    tip.style.setProperty('--point', clamp(x - left, 18, tip.offsetWidth - 18) + 'px')
    return top >= 10
  }
  tip.style.removeProperty('--point')
  if (!anchor) return false
  const left = anchor.x - tip.offsetWidth / 2
  const top = anchor.y - tip.offsetHeight - 16
  if (left < 10 || left + tip.offsetWidth > innerWidth - 10 || top < 80) return false
  tip.style.left = Math.round(left) + 'px'
  tip.style.top = Math.round(top) + 'px'
  return true
}
function showLabel(i, finger = null) {
  over = i
  const work = works[owner(i)]
  tip.firstElementChild.textContent = work ? work.title : 'Enter ' + rooms[1 - active].name + ' →'
  tip.classList.toggle('artwork', !!work)
  tip.classList.toggle('anchored', !!work && placeAbove(room?.artworkAnchor(i), finger))
  tip.classList.add('show')
}
function updateHover() {
  if (!room || walk.moving || stride || look.returning || offset > 0 || panelAnim) return
  const { x, y } = mouse
  const i = room.pick(x, y)
  if (over !== i) {
    if (i < 0) {
      hideTip()
      over = i
      return
    }
    canvas.style.cursor = 'pointer'
    showLabel(i)
  }
  // Doors and partially cropped artwork keep a label beside the mouse.
  if (i < 0 || tip.classList.contains('anchored')) return
  const left = x + tip.offsetWidth + 26 <= innerWidth ? x + 16 : x - tip.offsetWidth - 16
  tip.style.left = Math.max(10, left) + 'px'
  tip.style.top = (y + tip.offsetHeight + 28 <= innerHeight ? y + 18 : y - tip.offsetHeight - 18) + 'px'
}
function moveGesture(e) {
  if (drag) return trackDrag(e)
  if (e.pointerType !== 'mouse' || details.open || info.open || directory.open || !catalog.hidden) return
  mouse = { x: e.clientX, y: e.clientY }
  updateHover()
}
function endGesture(e) {
  if (!drag?.points.has(e.pointerId)) return
  trackDrag(e)
  const item = drag.release(e.pointerId)
  if (drag.points.size) return
  drag = null
  resetPointer()
  if (item >= 0) inspect(item)
  else schedule()
}
function cancelDrag(event) {
  if (!drag || (event?.pointerId != null && !drag.points.has(event.pointerId))) return
  drag.cancelHold()
  drag = null
  resetPointer()
  schedule()
}
function bindArtwork(surface) {
  surface.addEventListener('pointerdown', startGesture)
  surface.addEventListener('pointermove', moveGesture)
  surface.addEventListener('pointerup', endGesture)
  surface.addEventListener('pointercancel', cancelDrag)
  surface.addEventListener('lostpointercapture', cancelDrag)
  surface.addEventListener('pointerleave', () => {
    if (!drag) resetPointer()
  })
  surface.addEventListener('contextmenu', e => {
    if (drag?.touch || e.pointerType === 'touch') e.preventDefault()
  })
  // Touch actions run on pointerup. Don't let the follow-up click hit the
  // controls in a newly opened details sheet.
  surface.addEventListener(
    'touchend',
    e => {
      if (e.cancelable) e.preventDefault()
    },
    { passive: false }
  )
}
bindArtwork(canvas)
addEventListener('blur', () => {
  cancelDrag()
  resetPointer()
})
reduced.addEventListener('change', schedule)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelDrag()
    collections.forEach(data => data.motor.tick(performance.now(), false))
  } else schedule()
})
addEventListener('resize', () => {
  if (!drag) hideTip()
  views?.forEach(view => view.resize())
  schedule()
})
function flat() {
  views = null
  room = null
  cut = null
  afterWalk = null
  walk.go(selected, true)
  doorCaption(false)
  cancelDrag()
  recenter.hidden = true
  canvas.hidden = true
  $('#fallback').hidden = false
  $('#fallback').innerHTML = '<img alt="Artwork study">'
  bindArtwork($('#fallback img'))
  label()
}
canvas.addEventListener('webglcontextlost', flat)
function installRoom(index, stop = 0) {
  if (drag?.touch && drag.item >= 0) cancelDrag()
  active = index
  room = views?.[index] ?? null
  const data = collections[active]
  works = data.works
  images = data.images

  rotation = rotGoal = data.manual
  document.body.dataset.room = data.slug
  document.title = 'Room ' + serial(index) + ' — ' + data.name + ' · Raunak Anand'
  $('.room-id').textContent = 'Room ' + serial(index) + ' / ' + serial(rooms.length - 1)
  $('#roomName').textContent = data.name
  roomToggle.setAttribute('aria-label', 'Choose room, Room ' + serial(index) + ' — ' + data.name)
  $('#roomLabel').textContent = 'Room ' + serial(index) + ' / ' + data.name
  $('#roomBio').textContent = data.about
  $('.catalog-meta').textContent = 'Room ' + serial(index) + '  /  ' + data.category + '  /  05 exhibits'
  $('#catalog h1').textContent = data.name
  $$('#choices button').forEach((b, i) => b.setAttribute('aria-current', String(index === i)))
  populate()
  selected = subject = previous = stop
  doorCaption(false)
  label()
  resetPointer()
  schedule()
}

function saveLocation() {
  if (fromHash() !== active) location.hash = rooms[active].slug
}

function enterRoom(next, stop = 0, reopen = false) {
  const index = (next + rooms.length) % rooms.length
  directory.close()
  info.close()
  if (!catalog.hidden) list(false)
  if (index === active) {
    goTo(stop)
    return
  }
  const backward = stop === 4
  const destination = backward ? stop - lap : lap
  if (walk.ease && walk.target === destination) return
  cancelDrag()
  resetPointer()
  afterWalk = null
  if (details.open) dismiss()
  look.center(discrete())
  if (discrete()) {
    cut = null
    panelAnim = detailAnim = null
    offset = 0
    walk.go(stop, true)
    installRoom(index, stop)
    saveLocation()
    if (reopen) inspect(stop)
    return
  }
  // A guided visit and a hand-scrolled visit meet on the same centerline.
  if (!backward && !cut && walk.position < 4) {
    const at = Math.max(0, walk.position)
    cut = { ...tour(at, canvas.clientWidth / canvas.clientHeight), at }
  }
  walk.go(destination)
  if (walk.ease)
    Object.assign(
      walk.ease,
      walkingPace(walk.position, destination, canvas.clientWidth / canvas.clientHeight, cut)
    )
  if (reopen) afterWalk = () => inspect(stop)
  schedule()
}
const roomPhotos = GALLERY_PHOTOS
for (const [i, data] of rooms.entries()) {
  const choice = document.createElement('button')
  choice.innerHTML =
    '<img alt="" src="' +
    roomPhotos[i] +
    '"><span class="room-copy"><small>' +
    serial(i) +
    ' &nbsp; / &nbsp; ' +
    data.category +
    '</small><strong>' +
    data.name +
    '</strong></span>' +
    icon('arrow')
  choice.onclick = () => {
    if (active === i) directory.close()
    else enterRoom(i)
  }
  $('#choices').append(choice)
}
roomToggle.onclick = () => {
  cancelDrag()
  resetPointer()
  walk.stop()
  afterWalk = null
  directory.showModal()
}
for (const dialog of [directory, info]) dialog.addEventListener('close', schedule)
$('#directory button').onclick = () => directory.close()
addEventListener('hashchange', () => {
  if (fromHash() !== active) enterRoom(fromHash())
})
for (const data of collections) data.thumbs = data.images.map(img => img.toDataURL('image/jpeg', 0.88))
try {
  views = makeGallery(canvas, collections)
} catch (error) {
  console.warn('Showing the illustrated view.', error)
}
installRoom(active)
if (!room) flat()
else requestAnimationFrame(showGestureHint)
