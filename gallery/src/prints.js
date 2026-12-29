import { ink, tau } from './paper.js'
const { sin, cos } = Math

// A slotted pair of architectural brackets, followed by a close-up of
// the crossbars in the # sign. Both use the same cut-paper construction.
export function include(c, alt) {
  const { rect, poly, line, wash, dot } = ink(c)
  const teal = ['#008983', '#035353', '#123036']
  const orange = ['#ff602d', '#c72c11', '#862014']
  const saffron = ['#ffbf26', '#df6316', '#a13a17']
  const cream = ['#fff1c7', '#eeb56a', '#a76637']
  const cobalt = ['#244ec7', '#192b7f', '#111c4c']
  wash(...(alt ? ['#004b4e', '#03938d'] : ['#f8f0d8', '#e0d2af']))
  function relief(colors, points, h = 0.029) {
    const [face, left, lower] = colors
    const shadow = points.map(([x, y]) => [x - h, y + h * 1.25])
    c.save()
    c.shadowBlur = 0.013 * c.canvas.width
    c.shadowColor = '#32170065'
    c.shadowOffsetX = -0.012 * c.canvas.width
    c.shadowOffsetY = 0.017 * c.canvas.height
    poly(lower, ...shadow)
    c.restore()
    for (let j = 0; j < points.length; j++) {
      const k = (j + 1) % points.length
      poly(
        Math.abs(points[j][0] - points[k][0]) < 0.075 ? left : lower,
        points[j],
        points[k],
        shadow[k],
        shadow[j]
      )
    }
    poly(face, ...points)
    line('#fff8e45c', 0.002, ...points, points[0])
  }
  if (alt) {
    dot('#053537', 0.513, 0.503, 0.433)
    for (let i = 0; i < 18; i++) {
      c.beginPath()
      c.arc(0.513, 0.503, 0.418 - i * 0.008, 0, tau)
      c.strokeStyle = '#eaaa566b'
      c.lineWidth = 0.002
      c.stroke()
    }
    for (const x of [0.32, 0.623])
      relief(x < 0.5 ? cream : orange, [
        [x, 0.15],
        [x + 0.121, 0.15],
        [x, 0.84],
        [x - 0.121, 0.84]
      ])
    for (const y of [0.292, 0.575])
      relief(y < 0.5 ? saffron : teal, [
        [0.182, y],
        [0.855, y],
        [0.834, y + 0.115],
        [0.16, y + 0.115]
      ])
    return
  }
  c.translate(0.065, 0.045)
  c.scale(0.91, 0.91)
  for (let j = 0; j < 25; j++) {
    const radius = 0.228 + j * 0.0073
    c.beginPath()
    c.arc(0.5, 0.505, radius, 0, tau)
    c.strokeStyle = '#87672a55'
    c.lineWidth = 0.0014
    c.stroke()
  }
  dot('#ffbc20', 0.537, 0.466, 0.219)
  rect('#fff4d7', 0.308, 0.481, 0.445, 0.145)
  for (const side of [-1, 1]) {
    const x = side === -1 ? 0.4 : 0.64
    for (let k = 2; k >= 0; k--) {
      const start = x - 0.032 * k
      const pts = [
        [0, 0.195],
        [0.302, 0.434],
        [0.302, 0.551],
        [0, 0.791],
        [0, 0.603],
        [0.15, 0.493],
        [0, 0.382]
      ]
      relief(
        [side === 1 ? cobalt : teal, cream, orange][k],
        pts.map(([u, v]) => [start + u * side, v + 0.03 * k]),
        0.017
      )
    }
  }
  relief(orange, [
    [0.56, 0.128],
    [0.65, 0.128],
    [0.482, 0.85],
    [0.392, 0.85]
  ])
}

// An analytical-engine-inspired lace pattern. Each orbit is closed by
// using integer frequencies. Bands of punched squares encode its rhythm.
export function lovelace(c, alt, rand) {
  const { dot, rect, line, wash, glow } = ink(c)
  const paper = '#fff0bd',
    gold = '#efb458',
    pink = '#ff96a6',
    petrol = '#004848'
  const inkColor = alt ? petrol : '#520f2b'
  wash(...(alt ? ['#ffe9b8', '#f4c982'] : ['#290c26', '#8b1932', '#3c0925']))
  const thread = alt ? petrol : paper
  const accent = alt ? '#c33d20' : pink
  const brass = alt ? '#9e4f23' : gold
  if (!alt) glow('#ea513659', 0.5, 0.5, 0.43)
  for (const y of [0.044, 0.916]) {
    for (let i = 0; i < 40; i++) {
      for (let j = 0; j < 4; j++) {
        if (rand() < 0.4)
          rect(j === 1 ? accent : brass, 0.066 + i * 0.022, y + j * 0.01, 0.013, 0.005)
      }
    }
    line(brass, 0.0015, [0.052, y - 0.01], [0.948, y - 0.01])
    line(brass, 0.0015, [0.052, y + 0.044], [0.948, y + 0.044])
  }
  c.save()
  c.translate(0.5, 0.5)
  const petals = alt ? 8 : 12
  for (let i = 0; i < petals; i++) {
    c.rotate(tau / petals)
    for (let j = 0; j < 32; j++) {
      const t = j / 31
      c.strokeStyle = (j % 5 === 0 ? thread : brass) + 'c0'
      c.lineWidth = j % 5 === 0 ? 0.0021 : 0.001
      c.beginPath()
      c.ellipse(
        0.243,
        0,
        0.172 - 0.046 * t,
        0.026 + 0.037 * t,
        (t - 0.5) * (alt ? 1.59 : 1.08),
        0,
        tau
      )
      c.stroke()
    }
    dot(brass, 0.411, 0, 0.006)
    dot(thread, 0.397, 0, 0.004)
  }
  // Counter-rotating lines form a second, more tightly woven rosette.
  for (let j = 0; j < 30; j++) {
    const points = []
    for (let i = 0; i <= 900; i++) {
      const a = (i * tau) / 900,
        b = a * (1 - petals) + 0.045 * j
      const r = 0.071 + 0.0011 * j
      points.push([0.162 * cos(a) + r * cos(b), 0.162 * sin(a) + r * sin(b)])
    }
    line(j % 6 === 0 ? thread : accent + 'b5', j % 6 === 0 ? 0.002 : 0.001, ...points)
  }
  dot(inkColor, 0, 0, 0.089)
  for (let j = 0; j < 5; j++) {
    c.strokeStyle = j % 2 ? thread : brass
    c.lineWidth = 0.0024
    c.beginPath()
    c.arc(0, 0, 0.052 + j * 0.009, 0, tau)
    c.stroke()
  }
  for (let j = 0; j < 24; j++) {
    c.rotate(tau / 24)
    dot(gold, 0.02, 0, 0.017, 0.002)
  }
  c.restore()
}

// Illustrated fallback for the three-dimensional classroom mobile.
export function blocks(c) {
  const { line, rect, dot } = ink(c)
  const teal = '#038384',
    dark = '#112840',
    red = '#ed4a21',
    gold = '#ffb921',
    cream = '#fff1ca'
  rect('#f3dfb6')
  function block(color, x, y, w, h, r = 0.024) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = color
    c.fill()
  }
  line(dark, 0.006, [0.5, 0], [0.5, 0.24])
  dot(red, 0.5, 0.136, 0.041)
  for (const x of [0.411, 0.59]) {
    block(dark, x - 0.044, 0.679, 0.087, 0.2)
    block(teal, x - 0.074, 0.799, 0.148, 0.098)
  }
  line(dark, 0.042, [0.191, 0.429], [0.237, 0.66], [0.51, 0.565], [0.76, 0.6], [0.824, 0.758])
  for (const [x, y] of [
    [0.191, 0.429],
    [0.824, 0.758]
  ])
    dot(red, x, y, 0.061)
  block(gold, 0.333, 0.497, 0.334, 0.243, 0.055)
  line(dark, 0.02, [0.452, 0.572], [0.396, 0.609], [0.452, 0.645])
  line(dark, 0.02, [0.548, 0.572], [0.604, 0.609], [0.548, 0.645])
  line(dark, 0.02, [0.517, 0.552], [0.483, 0.664])
  block(teal, 0.241, 0.203, 0.518, 0.316, 0.083)
  block(cream, 0.287, 0.241, 0.426, 0.227, 0.061)
  for (const x of [0.413, 0.587]) block(dark, x - 0.023, 0.302, 0.046, 0.078)
  line(dark, 0.013, [0.47, 0.394], [0.5, 0.408], [0.53, 0.394])
}
