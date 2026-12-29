import { clamp, mix, overview, smooth, lap, threshold, doorwaySpeed } from './walk.js'

// The arch stands left of the last print's sightline. The next gallery
// starts on this same axis, with its entrance centered behind the camera.
export const heading = (-31 * Math.PI) / 180
export const spacing = 21
export const halfWidth = 1.83
export const spring = 2.21
export const reveal = 8.69
const { cos, sin, atan2, hypot } = Math
const shortest = a => atan2(sin(a), cos(a))

export function rotate(x, z, a) {
  return { x: x * cos(a) - z * sin(a), z: x * sin(a) + z * cos(a) }
}

// Both the eye and the look target use this transform in the adjacent
// scene. The two views share one projection, depth buffer and floor mirror.
export function adjacent(x, z, dir) {
  if (dir < 0) return rotate(x, z - spacing, heading)
  const p = rotate(x, z, -heading)
  return { x: p.x, z: p.z + spacing }
}

const run = spacing / 2 - overview(0, 1).z
const speed = run / (lap - threshold)
export const aligned = 4.94
const line = q => -spacing / 2 + (threshold - q) * speed
const guide = (x, a, b) => smooth(clamp((x - a) / (b - a), 0, 1))

// Cubic through position and velocity at both ends of an interval.
function join(a, b, va, vb, t) {
  return mix(a, b, smooth(t)) + t * (1 - t) * ((1 - t) * va - t * vb)
}

function traits(start, end, t) {
  return {
    away: mix(start.away, end.away, t),
    lens: mix(start.lens, end.lens, t),
    aimBias: mix(start.aimBias, end.aimBias, t)
  }
}

function approach(q, aspect) {
  const start = overview(4, aspect)
  const entry = overview(0, aspect)
  const { x, z } = rotate(start.x, start.z, -heading)
  const t = clamp((q - 4) / (aligned - 4), 0, 1)
  const lateral = join(x, 0, 0, 0, t)
  const depth = join(z, line(aligned), -3.4, -speed * (aligned - 4), t)
  const toward = atan2(-lateral, depth + reveal)
  const angle = mix(shortest(start.heading - heading), toward, guide(t, 0, 0.49))
  return {
    ...rotate(lateral, depth, heading),
    heading: heading + angle * (1 - guide(t, 0.56, 1)),
    ...traits(start, entry, guide(t, 0.14, 1))
  }
}

// A room choice takes a shorter arc around the central plinth instead of
// racing past four exhibits. Join the straight walk before entering the arch.
function shortcut(q, aspect, start) {
  const entry = overview(0, aspect)
  const p = rotate(start.x, start.z, -heading)
  const t = clamp((q - start.at) / (aligned - start.at), 0, 1)
  const a = atan2(p.x, -p.z)
  const radius = hypot(p.x, p.z)
  const r = join(
    radius,
    -line(aligned),
    -Math.max(0, radius - 3.3) * 2.4,
    Math.min(12, speed * (aligned - start.at)),
    t
  )
  const angle = a * (1 - guide(t, 0, 0.86))
  const x = r * sin(angle),
    z = -r * cos(angle)
  const toward = atan2(-x, z + reveal)
  const startYaw = atan2(-p.x, p.z + reveal)
  const yaw = toward + shortest(start.heading - heading - startYaw) * (1 - guide(t, 0, 0.5))
  return { ...rotate(x, z, heading), heading: heading + yaw, ...traits(start, entry, smooth(t)) }
}

export function tour(q, aspect, cut = null) {
  if (q < 0) return { ...overview(0, aspect), z: line(q + lap) + spacing }
  if (q >= aligned) {
    return { ...overview(0, aspect), ...rotate(0, line(q), heading), heading }
  }
  if (cut && q >= cut.at) return shortcut(q, aspect, cut)
  if (q <= 4) return overview(q, aspect)
  return approach(q, aspect)
}

// Allocate time by meters and turning angle. The room shortcut, a single
// arrow step and a partial walk into the arch all have different lengths.
export function walkingPace(from, to, aspect, cut) {
  function sample(q) {
    if (q >= threshold - lap) return tour(q, aspect, cut)
    const p = tour(q + lap, aspect)
    return { ...p, ...adjacent(p.x, p.z, 1), heading: p.heading - heading }
  }
  const cost = [0],
    n = 192
  let prev = sample(from),
    baseCost = 0
  for (let i = 1; i <= n; i++) {
    const p = sample(mix(from, to, i / n))
    const distance = hypot(p.x - prev.x, p.z - prev.z)
    const turn = Math.abs(shortest(p.heading - prev.heading))
    const step = Math.max(distance, turn * 3.8, 0.00001)
    baseCost += step
    cost.push(cost[i - 1] + step / doorwaySpeed(mix(from, to, (i - 0.5) / n)))
    prev = p
  }
  // Add the extra time only to the passage, preserving the gallery pace.
  const duration = (clamp(490 + baseCost * 168, 640, 5400) * cost[n]) / baseCost
  return {
    ms: duration,
    progress(t) {
      const ramp = 0.17
      const edge = Math.min(t, 1 - t)
      const distance = edge < ramp ? (edge * edge) / (2 * ramp) : edge - ramp / 2
      const s = distance / (1 - ramp)
      const mark = (t < 0.5 ? s : 1 - s) * cost[n]
      let i = 1
      while (i < n && cost[i] < mark) i++
      return (i - 1 + (mark - cost[i - 1]) / (cost[i] - cost[i - 1])) / n
    }
  }
}
