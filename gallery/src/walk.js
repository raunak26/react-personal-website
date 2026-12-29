// After stop four the route continues to the next gallery. At the middle
// of the passage, we change coordinate systems without moving the eye.
export const lap = 5.6
export const threshold = lap - 0.3
export const roomExit = position => (position >= threshold ? 1 : position < threshold - lap ? -1 : 0)

// One unit of travel joins two labeled exhibits. Keep the coordinate
// unwrapped so that walking backwards across the entrance is continuous.
export const wrap = x => ((x % 5) + 5) % 5
export const indexOf = x => wrap(Math.round(x))
export const closestStop = (x, index) => index + 5 * Math.round((x - index) / 5)
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = x => x * x * (3 - 2 * x)
// Slow down on the bend, hold a steady pace through the arch, and
// ease back up on arrival. Both room coordinate systems use this curve.
export function doorwaySpeed(position) {
  const q = position - lap * Math.floor(position / lap)
  const approach = smooth(clamp((q - 4.25) / 0.72, 0, 1))
  const arrival = smooth(clamp((lap - q) / 0.16, 0, 1))
  return 1 - 0.24 * approach * arrival
}
const rad = Math.PI / 180

// Entrance, right side of the pedestal, tangent to the perimeter,
// then the left side of the pedestal on the way back. Yaw is independent
// of the walking direction so the visitor can look along the curved wall.
// [distance, x, z, heading, heading on narrow displays]
const keys = [
  [0, 0, 6.65, 0, 0],
  [0.22, 1.57, 5.03, 2, 5],
  [0.48, 2.68, 1.74, 20, 20],
  [0.72, 2.42, -1.38, 55, 47],
  [1, 1.64, -3.94, 105, 84],
  [1.5, 3.94, -3.06, 144, 129],
  [2, 5.12, -0.79, 182, 171],
  [2.5, 3.5, 3.92, 239, 226],
  [3, -0.84, 5.09, 295, 283],
  [3.5, -3.92, 3.37, 319, 311],
  [4, -4.72, 0.95, 321, 324],
  [4.23, -5.07, 2.1, 343, 343],
  [4.52, -4.49, 4.84, 352, 353],
  [4.8, -1.85, 6.29, 357, 358],
  [5, 0, 6.65, 360, 360]
]
const last = keys.length - 1
function key(i, k) {
  if (i < 0) return keys[last - 1][k] - (k === 0 ? 5 : k >= 3 ? 360 : 0)
  if (i > last) return keys[1][k] + (k === 0 ? 5 : k >= 3 ? 360 : 0)
  return keys[i][k]
}
// Cubic Hermite interpolation with shared tangents through every join.
function tangent(i, k) {
  const prev = (key(i, k) - key(i - 1, k)) / (key(i, 0) - key(i - 1, 0))
  const next = (key(i + 1, k) - key(i, k)) / (key(i + 1, 0) - key(i, 0))
  if (prev * next <= 0) return 0
  return (2 * prev * next) / (prev + next)
}
export function pathAt(position, aspect) {
  const s = wrap(position)
  let i = 0
  while (s > keys[i + 1][0]) i++
  const size = keys[i + 1][0] - keys[i][0]
  const t = (s - keys[i][0]) / size
  const cubic = k =>
    mix(keys[i][k], keys[i + 1][k], smooth(t)) +
    size * t * (1 - t) * ((1 - t) * tangent(i, k) - t * tangent(i + 1, k))
  const wide = smooth(clamp((aspect - 0.85) / 0.75, 0, 1))
  const heading = mix(cubic(4), cubic(3), wide)
  const away = smooth(clamp(Math.min(s, 5 - s) / 0.86, 0, 1))
  return { x: cubic(1), z: cubic(2), heading: heading * rad, away }
}

// The overview backs away along the viewing direction. Ease that
// distance down as we pass the pedestal so the turn remains clear.
export function overview(position, aspect) {
  const pose = pathAt(position, aspect)
  const { heading, away } = pose
  const t = wrap(position)
  const pass = smooth(clamp((t - 0.22) / 0.37, 0, 1)) * smooth(clamp((0.99 - t) / 0.29, 0, 1))
  const back = mix(1.48, 1.65, away) * (1 - 0.89 * pass)
  const wide = smooth(clamp((aspect - 1) / 0.64, 0, 1))
  const entry = Math.max(mix(1.34, 1.43, wide), 1.467 / aspect)
  const along = Math.max(mix(1.6, 1.4, wide), 1.42 / aspect)
  const lens = mix(entry, along, away)
  // The leading print sits left of center along the wall, then on
  // the right as we come around the last bend towards the entrance.
  const turn = smooth(clamp((t - 3.28) / 0.65, 0, 1))
  const bias = mix(mix(0.17, 0.39, wide), -0.13, turn)
  return {
    ...pose,
    x: pose.x - Math.sin(heading) * back,
    z: pose.z + Math.cos(heading) * back,
    lens,
    aimBias: (2 * bias * away) / (aspect * lens)
  }
}

// A continuous target with a short, time-based follow. Limiting the
// outstanding distance avoids long coasts after a large trackpad fling.
export class Walk {
  position = 0
  target = 0
  ease = null
  lastTime = null
  get moving() {
    return !!this.ease || this.target !== this.position
  }
  stop() {
    this.ease = null
    this.target = this.position
    this.lastTime = null
  }
  move(delta) {
    if (this.ease || delta * (this.target - this.position) < 0) this.stop()
    const step = delta * doorwaySpeed(this.target + clamp(delta, -0.86, 0.86) / 2)
    this.target = this.position + clamp(this.target - this.position + step, -0.86, 0.86)
  }
  shift(distance) {
    this.position += distance
    this.target += distance
    if (this.ease) this.ease.start += distance
  }
  go(target, immediate = false) {
    this.stop()
    const d = Math.abs(target - this.position)
    this.target = target
    if (immediate || d < 0.0001) {
      this.position = target
      return
    }
    this.ease = { start: this.position, time: performance.now(), ms: 280 + Math.sqrt(d) * 1100 }
  }
  tick(time, dragging = false) {
    if (!this.moving) return
    const dt = clamp(this.lastTime == null ? 16.67 : time - this.lastTime, 1, 66)
    this.lastTime = time
    if (this.ease) {
      const t = clamp((time - this.ease.time) / this.ease.ms, 0, 1)
      this.position = mix(
        this.ease.start,
        this.target,
        this.ease.progress ? this.ease.progress(t) : smooth(t)
      )
      if (t >= 1) {
        this.position = this.target
        this.stop()
      }
      return
    }
    const remaining = this.target - this.position
    const travel = remaining * (1 - Math.exp(-dt / (dragging ? 47 : 98)))
    const limit = dt * (dragging ? 0.003 : 0.00106) * doorwaySpeed(this.position)
    this.position += clamp(travel, -limit, limit)
    if (Math.abs(this.target - this.position) < 0.00016) {
      this.position = this.target
      this.stop()
    }
  }
}
export function wheelDistance(event, height) {
  const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
  const pixels = raw * (event.deltaMode === 1 ? 23 : event.deltaMode === 2 ? height : 1)
  return pixels / clamp(height * 1.45, 940, 1350)
}
