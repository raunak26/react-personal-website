import test from 'node:test'
import assert from 'node:assert/strict'
import { Walk, overview, closestStop, wheelDistance, roomExit, threshold, lap } from './src/walk.js'
import { Mesh, PerspectiveCamera, PlaneGeometry, Vector3 } from 'three'
import { SculptureTurn, bloomPoint } from './src/sculpture.js'
import { Look, Gesture, holdDelay, onBackdrop } from './src/look.js'
import { angles, widths, detailPose, makePicker, sculptureTarget, NEXT_DOOR } from './src/room.js'

test('seamless loop in either direction, with space for the plinth', () => {
  for (const aspect of [0.46, 0.94, 1.4, 1.78]) {
    for (let k = 0; k < 5000; k++) {
      const q = k / 1000
      const p = overview(q, aspect),
        before = overview(q - 0.001, aspect),
        lap = overview(q - 5, aspect)
      assert.ok(Math.hypot(p.x - lap.x, p.z - lap.z) < 1e-8)
      assert.ok(Math.hypot(p.x - before.x, p.z - before.z) < 0.025)
      assert.ok(Math.abs(p.lens - before.lens) < 0.002)
      assert.ok(Math.cos(p.heading - before.heading) > 0.99998)
      const radius = Math.hypot(p.x, p.z)
      assert.ok(radius > 2.1 && radius < 8.6)
    }
  }
})
test('stopping between works holds position and reversing cancels drift', () => {
  for (const hz of [30, 60, 120]) {
    const walk = new Walk()
    walk.move(0.22)
    const advance = from => {
      for (let i = 0; i < hz * 2; i++) walk.tick(from + (1000 * i) / hz)
    }
    advance(0)
    assert.equal(walk.position, 0.22)
    assert.equal(walk.moving, false)
    walk.move(0.72)
    walk.tick(2000)
    const pivot = walk.position
    walk.move(-0.03)
    walk.tick(2010)
    assert.ok(walk.position < pivot)
    advance(2020)
    assert.equal(walk.position, pivot - 0.03)
  }
})
test('wheel units and horizontal swipes scale with input', () => {
  const delta = (deltaY, deltaMode = 0, deltaX = 0) => wheelDistance({ deltaY, deltaMode, deltaX }, 900)
  assert.equal(delta(46), delta(2, 1))
  assert.equal(delta(900), delta(1, 2))
  assert.equal(delta(-3, 0, 50), delta(50))
  assert.equal(delta(1) * 2, delta(2))
})
test('manual scrolling interrupts an arrow journey without snapping', () => {
  assert.equal(closestStop(0.25, 4), -1)
  assert.equal(closestStop(4.8, 0), 5)
  const walk = new Walk()
  walk.go(1)
  walk.tick(performance.now() + 500)
  const spot = walk.position
  assert.ok(spot > 0 && spot < 1)
  walk.move(-0.07)
  assert.equal(walk.target, spot - 0.07)
  assert.equal(walk.position, spot)
  assert.equal(walk.ease, null)
})

test('at least two entire prints fit horizontally at each stop, four on a wide entrance', () => {
  for (const aspect of [390 / 844, 675 / 721, 1, 4 / 3, 16 / 10, 16 / 9]) {
    for (let stop = 0; stop < 5; stop++) {
      const { x, z, heading, lens } = overview(stop, aspect)
      const { sin, cos, abs } = Math
      const visible = angles.map(
        (a, i) =>
          i > 0 &&
          [-1, 1].every(side => {
            const edge = (side * widths[i]) / 2
            const dx = 8.76 * sin(a) + edge * cos(a) - x
            const dz = -8.76 * cos(a) + edge * sin(a) - z
            const depth = dx * sin(heading) - dz * cos(heading)
            const lateral = dx * cos(heading) + dz * sin(heading)
            return abs(lateral) < depth * aspect * lens * 0.5
          })
      )
      if (stop) assert.ok(visible[stop])
      const minimum = !stop && aspect >= 1.6 ? 4 : 2
      assert.ok(visible.filter(Boolean).length >= minimum, `stop ${stop} at aspect ${aspect}`)
    }
  }
})

const pointer = (x, y, id = 1, type = 'mouse') => ({
  clientX: x,
  clientY: y,
  pointerId: id,
  pointerType: type
})

test('a click can open a piece, dragging anywhere only looks, Shift turns the sculpture', () => {
  for (const item of [-1, 0, 1, 8]) {
    const click = new Gesture(pointer(80, 100), item)
    assert.equal(click.move(pointer(81, 99)), undefined)
    assert.equal(click.release(1), item)
    const pan = new Gesture(pointer(80, 100), item)
    assert.deepEqual(pan.move(pointer(23, 160)), { mode: 'look', dx: -57, dy: 60 })
    assert.equal(pan.move(pointer(80, 100)).mode, 'look')
    assert.equal(pan.release(1), -1)
  }
  const spin = new Gesture({ ...pointer(0, 0), shiftKey: true }, 0)
  assert.equal(spin.move(pointer(150, 0)).mode, 'rotate')
  assert.equal(spin.release(1), -1)
})

test('walking and looking have independent inputs and independent resets', () => {
  const walk = new Walk(),
    look = new Look()
  const origin = overview(0, 1)
  look.drag(-220, 64, origin.lens, 720)
  assert.equal(walk.position, 0)
  assert.ok(look.yaw > 0 && look.pitch > 0)
  walk.move(wheelDistance({ deltaY: 200, deltaX: 0 }, 720))
  walk.tick(0)
  look.drag(40, -28, origin.lens, 720)
  const { yaw, pitch } = look
  for (let i = 1; i <= 120; i++) {
    walk.tick(i * 16)
    look.tick(16)
  }
  assert.ok(walk.position > 0)
  assert.equal(look.yaw, yaw)
  assert.equal(look.pitch, pitch)
  const place = walk.position
  look.center()
  look.tick(85)
  assert.ok(look.yaw > 0 && look.yaw < yaw)
  look.tick(1000)
  assert.equal(look.active, false)
  assert.equal(walk.position, place)
})

test('free look wraps horizontally, limits tilt and lets a new drag interrupt recentering', () => {
  const view = new Look()
  view.drag(-(Math.PI * 2 + 0.5) * 500, 10000, 2, 1000)
  assert.ok(Math.abs(view.yaw - 0.5) < 1e-9)
  assert.ok(view.pitch > 0 && view.pitch < Math.PI / 2)
  view.center()
  view.tick(72)
  const pitch = view.pitch
  view.drag(0, -32, 2, 1000)
  view.tick(1000)
  assert.ok(view.pitch < pitch && view.pitch > 0)
  assert.equal(view.returning, null)
  view.center(true)
  assert.equal(view.active, false)
})

test('one quick tap opens a piece immediately, while holding it previews the name only', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  for (const item of angles.keys()) {
    const previews = []
    const show = (i, point) => previews.push([i, point])
    const down = pointer(36, 350, 1, 'touch')
    const tap = new Gesture(down, item)
    tap.startHold(show)
    t.mock.timers.tick(holdDelay - 1)
    assert.equal(tap.release(1), item)
    t.mock.timers.tick(holdDelay)
    assert.deepEqual(previews, [])

    const press = new Gesture(down, item)
    press.startHold(show)
    press.move(pointer(40, 355, 1, 'touch'))
    t.mock.timers.tick(holdDelay)
    assert.deepEqual(previews, [[item, { x: 36, y: 350 }]])
    t.mock.timers.tick(1000)
    assert.equal(previews.length, 1)
    assert.equal(press.release(1), -1)
  }
})

test('a drag, second finger, cancelled touch or mouse cannot trigger a touch preview', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const finger = (id, x) => pointer(x, 200, id, 'touch')
  const unexpected = () => assert.fail('unexpected hold')
  const pan = new Gesture(finger(1, 50), 1)
  pan.startHold(unexpected)
  assert.equal(pan.move(finger(1, 80)).mode, 'look')
  const walk = new Gesture(finger(1, 50), 4)
  walk.startHold(unexpected)
  walk.add(finger(2, 120))
  const cancelled = new Gesture(finger(1, 50), 2)
  cancelled.startHold(unexpected)
  cancelled.cancelHold()
  const mouse = new Gesture(pointer(50, 200), 0)
  mouse.startHold(unexpected)
  t.mock.timers.tick(holdDelay + 100)
  assert.equal(mouse.release(1), 0)
  assert.equal(pan.release(1), -1)
  assert.equal(walk.move(finger(1, 70)).mode, 'walk')
  assert.equal(walk.release(1), -1)
  assert.equal(walk.release(2), -1)
})

test('a held sculpture can still be dragged or rotated without opening details', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const press = new Gesture(pointer(100, 125, 1, 'touch'), 0)
  press.startHold(() => {})
  t.mock.timers.tick(holdDelay)
  assert.equal(press.mode, 'hold')
  assert.equal(press.move(pointer(108, 126, 1, 'touch')), undefined)
  assert.equal(press.move(pointer(140, 125, 1, 'touch')).mode, 'look')
  press.add(pointer(195, 125, 2, 'touch'))
  assert.equal(press.move(pointer(160, 125, 1, 'touch')).mode, 'rotate')
  assert.equal(press.release(1), -1)
  assert.equal(press.release(2), -1)
})

test('one finger looks, two walk, lifting a finger never triggers an artwork click', () => {
  const finger = (id, x, y) => pointer(x, y, id, 'touch')
  const swipe = new Gesture(finger(1, 50, 80), 1)
  assert.equal(swipe.move(finger(1, 80, 80)).mode, 'look')
  swipe.add(finger(2, 160, 80))
  assert.deepEqual(swipe.move(finger(1, 80, 60)), { mode: 'walk', dx: 0, dy: -10 })
  assert.equal(swipe.move(finger(2, 160, 60)).mode, 'walk')
  assert.equal(swipe.release(2), -1)
  assert.equal(swipe.move(finger(1, 135, 60)), undefined)
  assert.equal(swipe.release(1), -1)
  const spin = new Gesture(finger(1, 40, 50), 0)
  spin.add(finger(2, 90, 50))
  assert.equal(spin.move(finger(1, 100, 50)).mode, 'rotate')
})

test('opening and closing a work from a reverse view keeps the eye clear of the plinth', () => {
  const eye = new Vector3(0, 1.55, -4.1)
  const destination = new Vector3(0, 1.51, 6.65)
  const target = new Vector3(0, 1.475, 0)
  const yaw = Math.PI - 0.3,
    pitch = 0.2
  for (let i = 0; i <= 100; i++) {
    const { position, focus } = detailPose(eye, yaw, pitch, destination, target, i / 100)
    assert.ok(Math.hypot(position.x, position.z) > 2)
    const forward = focus.sub(position).normalize()
    if (i === 0) {
      assert.ok(position.distanceTo(eye) < 1e-9)
      assert.ok(Math.abs(Math.atan2(forward.x, -forward.z) - yaw) < 1e-9)
      assert.ok(Math.abs(Math.asin(forward.y) - pitch) < 1e-9)
    }
    if (i === 100) {
      assert.ok(position.distanceTo(destination) < 1e-9)
      assert.ok(
        forward.distanceTo(
          target
            .clone()
            .sub(destination)
            .normalize()
        ) < 1e-9
      )
    }
  }
})

test('the sculpture completes one smooth turn every 24 seconds regardless of refresh rate', () => {
  for (const fps of [30, 60, 120]) {
    const spin = new SculptureTurn()
    for (let i = 0; i <= 24 * fps; i++) {
      const angle = spin.tick((i * 1000) / fps, true)
      const expected = (2 * Math.PI * i) / (fps * 24)
      assert.ok(Math.abs(Math.sin(angle) - Math.sin(expected)) < 1e-9)
      assert.ok(Math.abs(Math.cos(angle) - Math.cos(expected)) < 1e-9)
    }
  }
})

test('the automatic turn resumes from the same angle after manual control or reduced motion', () => {
  const spin = new SculptureTurn()
  spin.tick(0, true)
  const angle = spin.tick(6000, true)
  assert.equal(spin.tick(6050, false), angle)
  assert.equal(spin.tick(14500, false), angle)
  assert.equal(spin.tick(21000, true), angle)
  assert.equal(spin.tick(27000, true), Math.PI)
})

import { rooms } from './src/data.js'
import { centerpiece } from './src/objects.js'
import { owner } from './src/room.js'
import { Box3 } from 'three'

test('both rooms have five stories, with each physical piece linked to a story', () => {
  assert.deepEqual(
    rooms.map(r => r.slug),
    ['engineer', 'community']
  )
  assert.deepEqual(
    rooms.map(r => r.name),
    ['Work Experience', 'Volunteer Experience']
  )
  for (const room of rooms) {
    assert.equal(room.works.length, 5)
    assert.equal(new Set(room.works.map(w => w.title)).size, 5)
    angles.forEach((_, i) => {
      const piece = room.works[owner(i)]
      for (const key of ['title', 'label', 'description', 'role', 'note', 'job', 'linkLabel', 'type'])
        assert.ok(piece[key])
      assert.equal(new URL(piece.link).protocol, 'https:')
    })
  }
})

test('the chrome ribbon closes and its six petals line up head-on', () => {
  const tau = 2 * Math.PI
  assert.ok(bloomPoint(0).distanceTo(bloomPoint(tau)) < 1e-9)
  for (let i = 0; i < 60; i++) {
    const t = tau * i / 60
    const p = bloomPoint(t)
    const q = bloomPoint(t + tau / 6)
    assert.ok(Math.abs(q.x - (0.5 * p.x - Math.sqrt(0.75) * p.y)) < 1e-9)
    assert.ok(Math.abs(q.y - (0.5 * p.y + Math.sqrt(0.75) * p.x)) < 1e-9)
  }
})

test('all rotating exhibits have finite geometry and stay above their plinths', () => {
  for (const { slug } of rooms) {
    const { obj } = centerpiece(slug)
    obj.traverse(part => {
      if (!part.isMesh) return
      const vertices = part.geometry.getAttribute('position').array
      assert.ok(vertices.every(Number.isFinite))
    })
    const box = new Box3().setFromObject(obj)
    assert.ok(box.min.y >= 0.632 && box.max.y <= 6.32)
    assert.equal(box.max.y > 6, slug === 'community', 'Only the mobile hangs from the ceiling')
  }
})
test('the active room changes only at the center of the archway', () => {
  for (const stop of [0, 1, 2, 3, 4]) assert.equal(roomExit(stop), 0)
  assert.equal(roomExit(4.76), 0)
  assert.equal(roomExit(threshold - 0.01), 0)
  assert.equal(roomExit(threshold + 0.01), 1)
  assert.equal(roomExit(threshold - lap + 0.01), 0)
  assert.equal(roomExit(threshold - lap - 0.01), -1)
})

import {
  tour,
  adjacent,
  rotate,
  spacing,
  spring,
  heading,
  reveal,
  halfWidth,
  walkingPace
} from './src/route.js'
import { casing } from './src/door.js'

test('both cameras agree on the view throughout the passage, including a look back', () => {
  for (const aspect of [390 / 844, 675 / 721, 1.6, 2.15]) {
    for (const q of [5.1, 5.2, threshold, threshold + 0.14, lap]) {
      const exit = tour(q, aspect)
      const entry = tour(q - lap, aspect)
      const eye = adjacent(exit.x, exit.z, 1)
      assert.ok(Math.hypot(eye.x - entry.x, eye.z - entry.z) < 1e-8)
      assert.ok(Math.abs(exit.lens - entry.lens) < 1e-8)
      assert.equal(exit.away, entry.away)
      for (const yaw of [-Math.PI, 0.5, 1.8]) {
        const look = adjacent(
          exit.x + Math.sin(exit.heading + yaw),
          exit.z - Math.cos(exit.heading + yaw),
          1
        )
        assert.ok(Math.abs(look.x - entry.x - Math.sin(entry.heading + yaw)) < 1e-8)
        assert.ok(Math.abs(look.z - entry.z + Math.cos(entry.heading + yaw)) < 1e-8)
      }
      const reverse = adjacent(eye.x, eye.z, -1)
      assert.ok(Math.hypot(reverse.x - exit.x, reverse.z - exit.z) < 1e-8)
    }
  }
})

test('the guided route from any exhibit turns smoothly and clears the plinth, walls and arch', () => {
  for (const aspect of [390 / 844, 1, 16 / 9]) {
    for (const start of [0, 0.45, 1, 1.6, 2, 2.5, 3, 3.91, 4, 4.6]) {
      const cut = start < 4 ? { ...tour(start, aspect), at: start } : null
      const pace = walkingPace(start, lap, aspect, cut)
      let prev = tour(start, aspect),
        last = start
      for (let n = 0; n <= 360; n++) {
        const q = start + (lap - start) * pace.progress(n / 360)
        const p = tour(q, aspect, cut)
        assert.ok(q >= last - 1e-10)
        assert.ok(Math.hypot(p.x - prev.x, p.z - prev.z) < 0.15)
        assert.ok(Math.cos(p.heading - prev.heading) > 0.999)
        const r = Math.hypot(p.x, p.z)
        assert.ok(r > 2.1)
        if (r >= reveal - 0.08) {
          const local = rotate(p.x, p.z, -heading)
          assert.ok(Math.abs(local.x) < halfWidth - 0.8 && local.z < 0)
        }
        prev = p
        last = q
      }
      assert.ok(Math.abs(last - lap) < 1e-8)
    }
  }
})

test('both halves of the arch meet exactly around a shared opening', () => {
  const arch = casing()
  const v = arch.getAttribute('position')
  assert.ok(v.array.every(Number.isFinite))
  let seam = 0
  for (let i = 0; i < v.count; i++) {
    if (v.getZ(i) !== -spacing / 2) continue
    const x = v.getX(i),
      y = v.getY(i)
    const here = rotate(x, v.getZ(i), heading)
    const there = adjacent(here.x, here.z, 1)
    assert.ok(Math.abs(there.x - x) < 1e-8 && Math.abs(there.z - spacing / 2) < 1e-8)
    assert.ok(Math.abs(Math.hypot(x, Math.max(0, y - spring)) - halfWidth) < 1e-5)
    seam++
  }
  assert.ok(seam >= 70)
  arch.dispose()
})

test('rebasing the walk preserves scroll momentum, arrow destinations and reversals', () => {
  for (const dir of [1, -1]) {
    const w = new Walk()
    const start = dir === 1 ? 4 : 0
    const end = dir === 1 ? lap : 4 - lap
    w.go(start, true)
    w.go(end)
    Object.assign(w.ease, walkingPace(start, end, 1.6, null))
    const { time, ms } = w.ease
    let count = 0
    for (let i = 0; i <= 250; i++) {
      w.tick(time + (ms * i) / 248)
      const crossing = roomExit(w.position)
      if (!crossing) continue
      count++
      assert.equal(crossing, dir)
      const remaining = w.target - w.position
      w.shift(-dir * lap)
      assert.ok(Math.abs(w.target - w.position - remaining) < 1e-9)
    }
    assert.equal(count, 1)
    assert.equal(w.position, dir > 0 ? 0 : 4)
    w.go(dir === 1 ? threshold - 0.01 : threshold - lap + 0.01, true)
    w.move(0.24 * dir)
    w.tick(time + ms + 80)
    assert.equal(roomExit(w.position), dir)
    w.shift(-dir * lap)
    w.move(-0.16 * dir)
    w.tick(time + ms + 120)
    assert.equal(roomExit(w.position), -dir)
  }
})

test('scroll and touch steps slow through the arch in either direction, with normal steps at the art', () => {
  for (const dir of [-1, 1]) {
    for (const touch of [true, false]) {
      const step = (position, amount) => {
        const w = new Walk()
        w.go(position, true)
        w.move(dir * amount)
        w.tick(0, touch)
        return { travel: Math.abs(w.target - position), first: Math.abs(w.position - position) }
      }
      const regular = step(2, 0.04)
      assert.ok(Math.abs(regular.travel - 0.04) < 1e-10)
      for (const q of [threshold, threshold - lap]) {
        const slow = step(q, 0.04)
        assert.ok(slow.travel > regular.travel * 0.7 && slow.travel < regular.travel * 0.85)
        assert.ok(slow.first < regular.first)
        assert.ok(step(q, 0.6).first < step(2, 0.6).first)
      }
    }
  }
})

test('guided crossings linger inside the arch in both directions', () => {
  const extent = ((spacing / 2 - reveal) * (lap - threshold)) / (spacing / 2 - tour(0, 1.6).z)
  for (const [from, to, mid] of [
    [4, lap, threshold],
    [0, 4 - lap, threshold - lap]
  ]) {
    const pace = walkingPace(from, to, 1.6, null)
    let inside = 0
    for (let i = 0; i < 1000; i++) {
      const q = from + (to - from) * pace.progress(i / 1000)
      if (Math.abs(q - mid) < extent) inside += pace.ms / 1000
    }
    assert.ok(inside > 780 && inside < 950)
  }
})

test('a fingertip can move a little on any artwork, but a drag is never a tap', () => {
  for (const item of angles.keys()) {
    const touch = (x, y) => pointer(x, y, 1, 'touch')
    const tap = new Gesture(touch(50, 60), item)
    assert.equal(tap.move(touch(56, 68)), undefined)
    assert.equal(tap.release(1), item)
    const drag = new Gesture(touch(50, 60), item)
    assert.equal(drag.move(touch(63, 66)).mode, 'look')
    drag.move(touch(50, 60))
    assert.equal(drag.release(1), -1)
  }
})

test('phone entrance taps find the sculpture and both flanking prints in viewport coordinates', () => {
  const width = 390,
    height = 844,
    left = 8,
    top = 48
  const canvas = {
    width: 780,
    height: 1688,
    getBoundingClientRect: () => ({ width, height, left, top })
  }
  const { lens, z } = overview(0, width / height)
  const cam = new PerspectiveCamera((Math.atan(lens / 2) * 360) / Math.PI, width / height, 0.045, 55)
  cam.position.set(0, 1.51, z)
  cam.lookAt(0, 1.475, z - 6.65)
  cam.setViewOffset(width, height, 0, height * 0.055, width, height)
  cam.updateMatrixWorld()
  const hit = sculptureTarget(false)
  hit.updateMatrixWorld()
  const pieces = new Map([[hit, 0]])
  for (const id of [1, 4]) {
    const print = new Mesh(new PlaneGeometry(widths[id], widths[id]))
    print.position.set(8.757 * Math.sin(angles[id]), 2.02, -8.757 * Math.cos(angles[id]))
    print.rotation.y = -angles[id]
    print.updateMatrixWorld()
    pieces.set(print, id)
  }
  const pick = makePicker(canvas, cam, pieces)
  for (const [x, y, id] of [
    [35, 356, 4],
    [192, 360, 0],
    [315, 360, 1]
  ]) {
    assert.equal(pick(left + x, top + y, true), id)
  }
  assert.equal(pick(left + 195, top + 120, true), -1)
})

test('the robot target reaches the antenna and both grippers throughout a full turn', () => {
  const hit = sculptureTarget(true)
  hit.updateMatrixWorld()
  const camera = new PerspectiveCamera(48, 1, 0.045, 55)
  camera.position.set(0, 1.51, 6.65)
  camera.updateMatrixWorld()
  const pick = makePicker(
    { getBoundingClientRect: () => ({ width: 500, height: 500, left: 0, top: 0 }) },
    camera,
    new Map([[hit, 0]])
  )
  for (let i = 0; i < 24; i++) {
    const angle = (i * Math.PI) / 12
    for (const [r, y] of [[0, 3.63], [-1.45, 2.53], [1.13, 0.864]]) {
      const p = new Vector3(r * Math.cos(angle), y, r * Math.sin(angle)).project(camera)
      assert.equal(pick(250 * (1 + p.x), 250 * (1 - p.y)), 0)
    }
  }
})

test('only a missed touch gets edge tolerance, without extending doorways', () => {
  const camera = new PerspectiveCamera(90, 1, 0.1, 20)
  const panel = new Mesh(new PlaneGeometry(2, 2))
  panel.position.z = -5
  panel.updateMatrixWorld()
  const door = new Mesh(new PlaneGeometry(1, 1))
  door.position.set(2, 0, -5)
  door.updateMatrixWorld()
  const pick = makePicker(
    { getBoundingClientRect: () => ({ width: 400, height: 400, left: 0, top: 0 }) },
    camera,
    new Map([
      [panel, 5],
      [door, NEXT_DOOR]
    ])
  )
  assert.equal(pick(249, 200), -1)
  assert.equal(pick(249, 200, true), 5)
  assert.equal(pick(255, 200, true), -1)
  assert.equal(pick(265, 200, true), NEXT_DOOR)
  assert.equal(pick(307, 200, true), -1)
})

test('the follow-up click from tapping art above a phone sheet cannot dismiss it', () => {
  const dialog = new EventTarget()
  dialog.getBoundingClientRect = () => ({ left: 0, top: 390, right: 390, bottom: 844 })
  let closes = 0
  onBackdrop(dialog, () => closes++)
  const send = (type, y = 360) =>
    dialog.dispatchEvent(
      Object.assign(new Event(type), pointer(192, y, 1, 'touch'), { isPrimary: true })
    )
  send('click')
  send('pointerdown', 500)
  send('click')
  send('pointerdown')
  send('pointercancel')
  send('click')
  assert.equal(closes, 0)
  send('pointerdown')
  send('click')
  assert.equal(closes, 1)
})
