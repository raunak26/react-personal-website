import { bloomPoint } from './sculpture.js'

const { PI, sin, cos } = Math

// The illustrated version uses the same path as the rotating work. Sort
// the short sections by depth to preserve the crossings without WebGL.
export function calibration(c) {
  c.fillStyle = '#e9e7e1'
  c.fillRect(0, 0, 1, 1)
  const pieces = Array.from({ length: 540 }, (_, i) => {
    const p = bloomPoint((i * PI) / 270)
    const q = bloomPoint(((i + 1) * PI) / 270)
    return { p, q }
  })
  c.save()
  c.translate(0.5, 0.5)
  c.scale(0.42, -0.42)
  c.lineCap = 'round'
  for (const { p, q } of pieces.sort((a, b) => a.p.z - b.p.z)) {
    const normal = q
      .clone()
      .sub(p)
      .setZ(0)
      .normalize()
    const x = -0.115 * normal.y,
      y = 0.115 * normal.x
    const metal = c.createLinearGradient(p.x - x, p.y - y, p.x + x, p.y + y)
    metal.addColorStop(0, '#232a33')
    metal.addColorStop(0.19, '#ccc6bb')
    metal.addColorStop(0.42, '#20252a')
    metal.addColorStop(0.65, '#a3aec1')
    metal.addColorStop(0.85, '#ffffff')
    metal.addColorStop(1, '#464951')
    c.strokeStyle = metal
    c.lineWidth = 0.23
    c.beginPath()
    c.moveTo(p.x, p.y)
    c.lineTo(q.x, q.y)
    c.stroke()
  }
  c.restore()
}

function gradient(c, x, y, dx, dy, stops) {
  const g = c.createLinearGradient(x, y, x + dx, y + dy)
  for (const [t, color] of stops) g.addColorStop(t, color)
  return g
}

// The pane layout is shared with the four raised glass faces in the room.
export const paneSize = 0.414
export const paneStep = 0.438
const panes = [
  ['#a30d10', '#f52b11', '#ff5c24', '#ff985c'],
  ['#266605', '#69b200', '#97dd1e', '#deff6a'],
  ['#0a258b', '#006fd4', '#00affc', '#75e5ff'],
  ['#da5600', '#ffa600', '#ffd00b', '#fff686']
]
function traces(c, study) {
  // Compare two runs of a signal. A small divergence in the middle
  // of the sweep opens up into a second family of lines.
  for (let layer = 0; layer < 2; layer++) {
    const n = study ? 122 : 72
    for (let j = 0; j <= n; j++) {
      const t = j / n
      c.beginPath()
      c.moveTo(-0.05, 0.31 + t * 0.46)
      c.bezierCurveTo(
        0.21,
        0.72 - t * 0.85,
        0.26,
        0.91 - t * 0.57,
        0.51,
        0.66 - 0.31 * t - 0.09 * layer
      )
      c.bezierCurveTo(
        0.71,
        0.46 - 0.53 * t + 0.66 * layer * t,
        0.76,
        0.11 + 0.91 * t,
        1.05,
        0.7 - 0.59 * t
      )
      c.lineWidth = (0.00078 + 0.0015 * t ** 3) * (study ? 0.72 : 1)
      c.strokeStyle = layer ? 'rgba(255,255,249,.88)' : study ? '#013c85' : 'rgba(28,14,53,.49)'
      c.stroke()
    }
  }
}

export function signal(c, study = false) {
  if (study) {
    c.fillStyle = gradient(c, 0, 0, 0.85, 0.38, [
      [0, '#031f85'],
      [0.25, '#004fff'],
      [0.52, '#00b4fe'],
      [0.72, '#12d3b3'],
      [1, '#00378a']
    ])
    c.fillRect(0, 0, 1, 1)
    c.translate(0.5, 0.5)
    c.rotate(-0.36)
    c.scale(1.55, 1.85)
    c.translate(-0.5, -0.5)
    traces(c, true)
    return
  }
  c.fillStyle = gradient(c, 0, 0, 0.4, 1, [
    [0, '#ecebe5'],
    [0.54, '#fffdf5'],
    [1, '#dad9d0']
  ])
  c.fillRect(0, 0, 1, 1)
  for (let i = 0; i < 4; i++) {
    const x = 0.5 + ((i % 2) - 0.5) * paneStep - paneSize / 2
    const y = 0.5 + ((i >> 1) - 0.5) * paneStep - paneSize / 2
    const [dark, base, mid, light] = panes[i]
    c.save()
    c.translate(x, y)
    c.scale(paneSize, paneSize)
    c.shadowColor = dark + '85'
    c.shadowBlur = 0.022 * c.canvas.width
    c.shadowOffsetY = 0.017 * c.canvas.height
    c.shadowOffsetX = -0.009 * c.canvas.width
    c.fillStyle = dark
    c.fillRect(0, 0, 1, 1)
    c.restore()
    c.save()
    c.beginPath()
    c.rect(x, y, paneSize, paneSize)
    c.clip()
    c.save()
    c.translate(x, y)
    c.scale(paneSize, paneSize)
    c.fillStyle = gradient(c, 0, 1, 0.68, -0.76, [
      [0, dark],
      [0.32, base],
      [0.76, mid],
      [1, base]
    ])
    c.fillRect(0, 0, 1, 1)
    const caustic = c.createRadialGradient(1.08, 0.07, 0.32, 1.08, 0.07, 1.16)
    caustic.addColorStop(0, light + '00')
    caustic.addColorStop(0.46, light + 'ba')
    caustic.addColorStop(0.54, light + '24')
    caustic.addColorStop(0.9, dark + '00')
    caustic.addColorStop(1, dark + '77')
    c.fillStyle = caustic
    c.fillRect(0, 0, 1, 1)
    c.restore()
    traces(c, false)
    c.translate(x, y)
    c.scale(paneSize, paneSize)
    c.fillStyle = gradient(c, 0.14, 0, 0.69, 0.44, [
      [0, '#ffffff53'],
      [0.18, '#ffffff04'],
      [0.54, '#ffffff0d'],
      [0.55, '#ffffff28'],
      [1, '#ffffff00']
    ])
    c.fillRect(0, 0, 1, 1)
    for (let j = 0; j < 4; j++) {
      c.fillStyle = gradient(c, 0, 0, 0, 0.055, [
        [0, dark],
        [0.08, light],
        [0.23, base],
        [0.29, light],
        [0.39, dark + 'ac'],
        [1, base + '00']
      ])
      c.fillRect(0, 0, 1, 0.055)
      c.translate(1, 0)
      c.rotate(PI / 2)
    }
    c.restore()
  }
}

// Ridges at different depths move at different rates from frame to frame.
function landscape(c, frame) {
  c.fillStyle = gradient(c, 0, 0, 0, 1, [
    [0, '#29000e'],
    [0.28, '#ca041a'],
    [0.5, '#ff5434'],
    [0.68, '#ffa777'],
    [1, '#430512']
  ])
  c.fillRect(0, 0, 1, 1)
  c.beginPath()
  c.arc(0.49 + 0.095 * frame, 0.5 - 0.135 * frame, 0.186, 0, 2 * PI)
  c.fillStyle = gradient(c, 0, 0.22, 0, 0.47, [
    [0, '#ffecb7'],
    [0.56, '#ffbe80'],
    [1, '#ff3926']
  ])
  c.fill()
  const layers = ['#e63427', '#bc1019', '#800318', '#510014', '#29010e', '#0d070c']
  for (const [i, ink] of layers.entries()) {
    c.fillStyle = ink
    c.beginPath()
    c.moveTo(0, 1)
    for (let j = 0; j <= 240; j++) {
      const x = j / 240
      const u = x + 2.7 * i + frame * (0.04 + 0.04 * i)
      const y =
        0.48 +
        0.079 * i +
        0.068 * sin(6 * u) +
        0.033 * cos(14 * u) +
        0.015 * sin(29 * u) +
        0.008 * cos(67 * u) +
        0.003 * sin(223 * u)
      c.lineTo(x, y)
    }
    c.lineTo(1, 1)
    c.fill()
  }
}

// Four folds of a strip of film. The image inside each frame is a later
// moment of the same sunrise that fills the companion print.
export function sequence(c, study = false) {
  if (study) {
    landscape(c, 0.6)
    const count = 27
    for (let i = 0; i < count; i++) {
      const x = i / count
      const strength = Math.abs(x - 0.5)
      c.globalAlpha = 0.24 + strength
      c.fillStyle = gradient(c, x, 0, 1 / count, 0, [
        [0, '#10000bdc'],
        [0.13, '#21000c44'],
        [0.83, '#ff7c3c18'],
        [0.99, '#ff99674a']
      ])
      c.fillRect(x, 0, 1 / count, 1)
    }
    c.globalAlpha = 1
    return
  }
  const light = c.createRadialGradient(0.49, 0.46, 0.06, 0.49, 0.46, 0.57)
  light.addColorStop(0, '#700314')
  light.addColorStop(0.53, '#31000e')
  light.addColorStop(1, '#09070b')
  c.fillStyle = light
  c.fillRect(0, 0, 1, 1)

  const outside = [
    [0.052, 0.806],
    [0.207, 0.156],
    [0.5, 0.432],
    [0.793, 0.156],
    [0.948, 0.806]
  ]
  const inside = [
    [0.225, 0.806],
    [0.299, 0.485],
    [0.5, 0.682],
    [0.701, 0.485],
    [0.775, 0.806]
  ]
  for (let i = 0; i < 4; i++) {
    const mix = (a, b, t) => a + (b - a) * t
    const at = (u, v) =>
      outside[i].map((x, k) =>
        mix(mix(x, outside[i + 1][k], u), mix(inside[i][k], inside[i + 1][k], u), v)
      )
    function rect(x, y, w, h, paint) {
      c.fillStyle = paint
      c.beginPath()
      c.moveTo(...at(x, y))
      c.lineTo(...at(x + w, y))
      c.lineTo(...at(x + w, y + h))
      c.lineTo(...at(x, y + h))
      c.closePath()
      c.fill()
    }
    const start = at(0, 0.5),
      end = at(1, 0.5)
    const across = stops => gradient(c, ...start, end[0] - start[0], end[1] - start[1], stops)
    rect(0, 0, 1, 1, '#eb001c')
    const count = i === 0 || i === 3 ? 4 : 3
    for (let j = 0; j < count; j++) {
      const u = (j + 0.04) / count,
        width = 0.92 / count
      const a = at(u, 0.13),
        b = at(u + width, 0.13),
        d = at(u, 0.87)
      c.save()
      rect(u, 0.13, width, 0.74, '#bf0015')
      c.clip()
      // Fill a little beyond the gate to account for the taper at a fold.
      c.transform(b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1], ...a)
      c.translate(-0.21, -0.17)
      c.scale(1.42, 1.34)
      c.globalAlpha = 0.87
      landscape(c, (i + j / count) / 2 - 1)
      c.restore()
      for (let k = 0; k < 5; k++) {
        const gate = (j + (k + 0.18) / 5) / count
        for (const v of [0.042, 0.908]) rect(gate, v, 0.115 / count, 0.05, '#2a0111')
      }
    }
    const front = [
      [0, '#ff714b99'],
      [0.44, '#ff001054'],
      [0.94, '#aa000722'],
      [1, '#ff8a6380']
    ]
    const back = [
      [0, '#47000b33'],
      [0.55, '#2400097c'],
      [1, '#09000bea']
    ]
    const stops = i === 0 || i === 2 ? front : back
    rect(0, 0, 1, 1, across(i < 2 ? stops : stops.map(([t, color]) => [1 - t, color])))
    for (const v of [0, 0.115, 0.878, 0.989]) rect(0, v, 1, 0.011, '#ff9872a8')
    rect(0, 0, 0.008, 1, '#ffc9a485')
  }
}
