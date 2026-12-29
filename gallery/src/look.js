import { clamp, smooth } from './walk.js'

const limit = (55 * Math.PI) / 180
const wrapAngle = radians => Math.atan2(Math.sin(radians), Math.cos(radians))

// Angles are relative to the current tour heading. The walking path
// never depends on them, even when the visitor is looking backwards.
export class Look {
  yaw = 0
  pitch = 0
  returning = null

  get active() {
    return Math.abs(this.yaw) + Math.abs(this.pitch) > 0.0001
  }

  drag(dx, dy, lens, height) {
    this.returning = null
    // Use the camera's focal length in CSS pixels so the room follows
    // the grabbed point at the center of the view, on any display.
    const scale = clamp(lens / height, 0.001, 0.0045)
    this.yaw = wrapAngle(this.yaw - dx * scale)
    this.pitch = clamp(this.pitch + dy * scale, -limit, limit)
  }

  center(immediate = false) {
    this.returning = null
    if (immediate || !this.active) {
      this.yaw = this.pitch = 0
      return
    }
    const distance = Math.hypot(this.yaw, this.pitch)
    this.returning = {
      yaw: this.yaw,
      pitch: this.pitch,
      elapsed: 0,
      duration: 230 + 230 * distance
    }
  }

  tick(dt) {
    const from = this.returning
    if (!from) return
    from.elapsed += dt
    const remaining = 1 - smooth(Math.min(1, from.elapsed / from.duration))
    this.yaw = from.yaw * remaining
    this.pitch = from.pitch * remaining
    if (!remaining) this.center(true)
  }
}

// A hold consumes the tap, but can still turn into a drag or a two-finger walk.
export const holdDelay = 420
export class Gesture {
  constructor(event, item) {
    this.points = new Map()
    this.item = item
    this.touch = event.pointerType === 'touch'
    this.sculpture = item === 0
    this.rotate = event.shiftKey && this.sculpture
    this.mode = null
    this.add(event)
  }

  startHold(show) {
    if (!this.touch || this.item < 0 || this.points.size !== 1 || this.mode) return
    this.holdTimer = setTimeout(() => {
      this.mode = 'hold'
      show(this.item, this.origin)
    }, holdDelay)
  }

  cancelHold() {
    clearTimeout(this.holdTimer)
  }

  add(event) {
    this.points.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (this.points.size === 2) {
      this.cancelHold()
      this.item = -1
      this.mode = null
    }
    this.origin = this.midpoint()
  }

  midpoint() {
    const [a, b = a] = this.points.values()
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  }

  move(event) {
    const point = this.points.get(event.pointerId)
    if (!point || this.mode === 'done') return
    point.x = event.clientX
    point.y = event.clientY
    const now = this.midpoint()
    const dx = now.x - this.origin.x,
      dy = now.y - this.origin.y
    if (!this.mode || this.mode === 'hold') {
      // A fingertip can roll slightly on a small print before lifting.
      const threshold = !this.touch ? 4 : this.item >= 0 ? 12 : 7
      if (Math.hypot(dx, dy) < threshold) return
      this.cancelHold()
      if (this.points.size === 2) {
        this.horizontal = Math.abs(dx) > Math.abs(dy)
        this.mode = this.sculpture && this.horizontal ? 'rotate' : 'walk'
      } else this.mode = this.rotate ? 'rotate' : 'look'
    }
    this.origin = now
    return { mode: this.mode, dx, dy }
  }

  release(id) {
    if (!this.points.delete(id)) return -1
    this.cancelHold()
    const item = this.mode ? -1 : this.item
    this.mode = 'done'
    return item
  }
}

// An artwork can open its dialog between pointerup and click. Only a
// separate press that starts and ends on the backdrop should dismiss it.
export function onBackdrop(dialog, close) {
  function outside(e) {
    if (e.target !== dialog) return false
    const { left, right, top, bottom } = dialog.getBoundingClientRect()
    return e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom
  }
  let pressed = false
  function reset() {
    pressed = false
  }
  dialog.addEventListener('pointerdown', e => {
    pressed = e.isPrimary && outside(e)
  })
  dialog.addEventListener('pointercancel', reset)
  dialog.addEventListener('close', reset)
  dialog.addEventListener('click', e => {
    const dismiss = pressed && outside(e)
    reset()
    if (dismiss) close()
  })
}
