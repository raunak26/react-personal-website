import { ink, tau } from './paper.js'
const { sin, cos } = Math

const navy = '#092647',
  aggie = '#124973',
  straw = '#ffc441',
  ivory = '#ffedbb'

// Screen prints at opposite ends of the day. The round tank, sun and
// moon echo each other, while rows of crops point back toward campus.
export function davis(c, alt, rand) {
  const { dot, rect, line, poly, wash } = ink(c)
  wash(...(alt ? ['#081c3e', '#185480', '#74aeaf'] : ['#1e6291', '#80bed0', '#fff5b3']))
  dot(alt ? ivory : straw, alt ? 0.29 : 0.57, alt ? 0.29 : 0.413, alt ? 0.15 : 0.335)
  if (alt) {
    for (let i = 0; i < 85; i++) dot(ivory, rand(), rand() * 0.48, 0.0006 + 0.0014 * rand())
  } else {
    for (const [x, y, r] of [
      [0.07, 0.24, 0.23],
      [0.18, 0.26, 0.18],
      [0.96, 0.32, 0.22],
      [0.12, 0.4, 0.19],
      [0.89, 0.45, 0.17]
    ]) {
      poly(
        '#fff6d1c9',
        [x - r, y],
        [x + r, y],
        [x + r * 0.33, y - 0.011],
        [x - r * 0.27, y - 0.008]
      )
    }
    for (let i = 0; i < 5; i++) {
      const x = 0.69 + i * 0.045,
        y = 0.2 + 0.015 * i - 0.035 * sin(i * 1.2)
      line(navy, 0.003, [x - 0.017, y - 0.009], [x, y], [x + 0.014, y - 0.012])
    }
  }
  for (let k = 0; k < 3; k++) {
    const points = []
    for (let i = 0; i <= 100; i++) {
      const x = i / 100
      points.push([
        x,
        0.5 + 0.063 * k + 0.041 * sin(8 * x + k * 4) + 0.01 * cos(19 * x + 3 * k) + 0.002 * rand()
      ])
    }
    poly(['#649497', aggie, navy][k], ...points, [1, 1], [0, 1])
  }
  for (let j = 0; j < 22; j++) {
    const x = rand(),
      h = 0.024 + rand() * 0.099
    dot(navy, x, 0.64 - h * 0.45, 0.006 + rand() * 0.018, h * 0.55)
  }
  if (!alt) {
    c.save()
    c.translate(0.403, 0)
    // Four lattice legs, cross braces and the central riser.
    for (const x of [-0.109, -0.042, 0.042, 0.109]) {
      line(navy, 0.01, [x * 0.79, 0.34], [x, 0.67])
    }
    for (const y of [0.41, 0.49, 0.57]) {
      const w = 0.09 + (y - 0.41) * 0.1
      line(navy, 0.005, [-w, y], [w, y])
      for (const side of [-1, 1]) {
        line(navy, 0.003, [side * w, y], [0, y + 0.08])
        line(navy, 0.003, [0, y], [side * (w + 0.006), y + 0.08])
      }
    }
    rect(navy, -0.017, 0.336, 0.034, 0.33)
    rect(aggie, -0.015, 0.34, 0.008, 0.32)
    poly(navy, [-0.14, 0.327], [0.14, 0.327], [0.055, 0.393], [-0.055, 0.393])
    poly(aggie, [-0.14, 0.327], [-0.026, 0.37], [0.134, 0.327], [0.06, 0.371], [-0.055, 0.388])
    dot(navy, 0, 0.223, 0.143, 0.054)
    dot(ivory, 0.013, 0.222, 0.125, 0.046)
    rect(navy, -0.142, 0.22, 0.284, 0.112)
    dot(navy, 0, 0.33, 0.142, 0.02)
    rect(ivory, -0.093, 0.22, 0.231, 0.106)
    dot(ivory, 0.0225, 0.324, 0.1155, 0.016)
    rect('#e9b45e', -0.102, 0.222, 0.014, 0.108)
    rect(navy, -0.149, 0.214, 0.298, 0.008)
    rect(navy, -0.15, 0.328, 0.3, 0.007)
    line(navy, 0.004, [0, 0.17], [0, 0.139])
    dot(straw, 0, 0.138, 0.005)
    c.save()
    c.translate(0.018, 0.285)
    c.scale(0.001, 0.001)
    c.fillStyle = navy
    c.font = 'bold 44px Georgia, serif'
    c.textAlign = 'center'
    c.fillText('UC Davis', 0, 0, 188)
    c.restore()
    c.restore()
  }
  rect(alt ? aggie : '#ec9026', 0, 0.65, 1, 0.35)
  for (let j = -9; j <= 10; j++) {
    const x = 0.4 + j * 0.26
    c.beginPath()
    c.moveTo(0.4 + j * 0.043, 0.65)
    c.bezierCurveTo(0.46 + j * 0.057, 0.71, x + 0.24, 0.84, x, 1)
    c.lineTo(x + 0.145, 1)
    c.bezierCurveTo(x + 0.32, 0.84, 0.48 + j * 0.059, 0.71, 0.42 + j * 0.043, 0.65)
    c.fillStyle = alt ? navy : j % 3 ? straw : ivory
    c.fill()
  }
  // Blooming California poppies in the companion panel.
  if (alt) {
    for (const [x, y, r, a] of [
      [0.63, 0.23, 0.17, 0.27],
      [0.14, 0.56, 0.115, -0.43],
      [0.87, 0.5, 0.137, 0.55],
      [0.44, 0.47, 0.18, -0.25],
      [0.32, 0.78, 0.11, 0.2],
      [0.7, 0.72, 0.15, -0.17]
    ]) {
      const stem = x - sin(a) * (1 - y)
      line(navy, 0.01, [stem, 1], [x, y])
      for (let j = 0; j < 5; j++) {
        const t = 0.26 + j * 0.14,
          side = j % 2 ? 1 : -1
        const px = x + (stem - x) * t,
          py = y + (1 - y) * t
        dot('#0a415a', px + side * 0.032, py - 0.042, 0.013, 0.063, 0.65 * side)
      }
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.scale(r, r)
      dot('#e86011', 0, -0.22, 0.83, 0.59)
      for (const side of [-1, 1]) {
        c.save()
        c.scale(side, 1)
        c.beginPath()
        c.moveTo(0, 0.76)
        c.bezierCurveTo(0.6, 0.56, 0.89, -0.25, 1.04, -0.64)
        c.quadraticCurveTo(0.51, -0.72, 0.19, -0.35)
        c.fillStyle = side > 0 ? '#ffac19' : '#ff8413'
        c.fill()
        c.restore()
      }
      for (let j = -3; j <= 3; j++) {
        const h = -0.37 + 0.025 * Math.abs(j)
        line('#973712', 0.021, [0, 0.24], [j * 0.086, h])
        dot(ivory, j * 0.086, h, 0.04)
      }
      c.beginPath()
      c.moveTo(0, 0.762)
      c.bezierCurveTo(-0.47, 0.7, -0.52, 0.02, -0.86, -0.26)
      c.bezierCurveTo(-0.33, -0.26, 0.03, 0.11, 0.74, -0.16)
      c.quadraticCurveTo(0.45, 0.61, 0, 0.762)
      c.fillStyle = straw
      c.fill()
      for (let i = -3; i <= 3; i++) line('#ff9d21', 0.019, [0, 0.726], [i * 0.123, 0.057])
      c.restore()
    }
  }
}

const night = '#100f35',
  purple = '#542890',
  gold = '#ffb827',
  lit = '#fff597'

// The Sacramento River runs beneath the two lift towers. Circuit traces
// on the opposite print converge on the capitol in the distance.
export function sacramento(c, alt, rand) {
  const { dot, rect, line, poly, wash, glow } = ink(c)
  wash('#100e41', '#5532ad', '#fb4e80', '#ffab4a', '#1a1038')
  for (let i = 0; i < 140; i++) dot('#ffd8d3', rand(), rand() * 0.4, 0.0005 + rand() * 0.0013)
  const sunX = alt ? 0.26 : 0.615
  glow('#ff506dc9', sunX, 0.4, 0.45)
  const sunset = c.createLinearGradient(0, 0.16, 0, 0.54)
  sunset.addColorStop(0, '#fff9b0')
  sunset.addColorStop(1, '#ff6420')
  dot(sunset, sunX, 0.393, 0.219)
  for (let i = 0; i < 13; i++)
    rect('#f744709a', sunX - 0.221, 0.32 + i * 0.02, 0.442, 0.001 + i * 0.00074)
  for (let layer = 0; layer < 3; layer++) {
    let x = -0.02
    while (x < 1) {
      const w = 0.028 + rand() * 0.068
      const h = 0.062 + rand() * 0.21 + layer * 0.025
      const y = 0.6 + layer * 0.045 - h
      const color = ['#7b399b', '#372171', night][layer]
      rect(color, x, y, w, h + 0.05)
      rect(color, x + 0.2 * w, y - 0.011, w * 0.6, 0.02)
      rect('#f94d7b', x, y, 0.003, h)
      if (rand() < 0.23) rect(color, x + w / 2, y - 0.06, 0.002, 0.064)
      if (layer)
        for (let k = 0.009; k < w - 0.005; k += 0.009) {
          for (let t = 0.012; t < h; t += 0.014) {
            if (rand() < 0.39)
              rect(rand() < 0.5 ? '#ff8996' : '#6999f0', x + k, y + t, 0.004, 0.005)
          }
        }
      x += w + 0.002
    }
  }
  if (alt) {
    rect('#211244', 0, 0.66, 1, 0.34)
    // Dome, drum, portico and lantern.
    rect(night, 0.49, 0.25, 0.02, 0.12)
    dot(gold, 0.5, 0.25, 0.012)
    dot('#ffa66a', 0.5, 0.453, 0.108, 0.129)
    dot('#6a3682', 0.519, 0.45, 0.094, 0.125)
    for (let i = -3; i <= 3; i++) {
      c.beginPath()
      c.moveTo(0.5, 0.326)
      c.quadraticCurveTo(0.5 + i * 0.031, 0.36, 0.5 + i * 0.033, 0.447)
      c.lineWidth = 0.003
      c.strokeStyle = '#ffe39c'
      c.stroke()
    }
    rect(night, 0.377, 0.438, 0.246, 0.144)
    for (let i = 0; i < 12; i++) rect('#ef976c', 0.393 + i * 0.018, 0.449, 0.008, 0.076)
    rect('#fbcb74', 0.375, 0.432, 0.25, 0.009)
    rect('#de5c6d', 0.28, 0.568, 0.44, 0.102)
    for (let i = 0; i < 10; i++) rect(night, 0.302 + i * 0.042, 0.575, 0.025, 0.092)
    poly(gold, [0.24, 0.57], [0.5, 0.488], [0.76, 0.57])
    poly(night, [0.302, 0.56], [0.5, 0.507], [0.698, 0.56])
    for (let i = -10; i <= 10; i++) {
      const x = 0.5 + i * 0.046,
        bend = 0.88 - 0.014 * Math.abs(i)
      const color = ['#1ee9ff', '#eb3c9a', '#ff9058'][Math.abs(i) % 3]
      line(color, 0.003, [x, 0.69], [x, bend], [x + i * 0.053, 1])
      dot(color, x, 0.69, 0.006)
    }
    return
  }
  rect(night, 0, 0.68, 1, 0.32)
  for (let i = 0; i < 1800; i++) {
    const x = rand(),
      y = 0.69 + rand() * 0.31
    const tower = Math.abs(Math.abs(x - 0.5) - 0.282) < 0.038 + rand() * 0.056
    rect(
      tower ? (rand() < 0.45 ? gold : '#d55838') : [purple, '#ff317b', '#386ee7', '#ad45a9'][i % 4],
      x,
      y,
      rand() * 0.068,
      0.0005 + 0.0025 * rand()
    )
  }
  for (const x of [0.217, 0.783]) {
    rect(night, x - 0.082, 0.303, 0.164, 0.409)
    rect('#ca5948', x - 0.07, 0.291, 0.14, 0.385)
    rect(night, x - 0.043, 0.332, 0.086, 0.346)
    for (const side of [-1, 1]) {
      const a = x + 0.058 * side
      rect(gold, a - 0.014, 0.238, 0.028, 0.45)
      rect(lit, a - 0.012, 0.253, 0.005, 0.404)
      poly('#ff7326', [a - 0.014, 0.238], [a, 0.203], [a + 0.014, 0.238])
      dot(lit, a, 0.224, 0.004)
      for (let j = 0; j < 6; j++) rect('#c34642', a - 0.007, 0.36 + 0.011 * j, 0.014, 0.005)
    }
    for (const y of [0.294, 0.412, 0.45]) {
      rect(gold, x - 0.058, y, 0.116, 0.02)
      line(lit, 0.003, [x - 0.058, y], [x + 0.058, y])
    }
    for (let i = 0; i < 8; i++)
      line('#ffcf58', 0.002, [x - 0.04 + i * 0.011, 0.315], [x - 0.04 + i * 0.011, 0.412])
    rect(night, x - 0.098, 0.68, 0.196, 0.033)
    glow('#ffad265e', x, 0.52, 0.197)
  }
  rect(night, 0, 0.56, 1, 0.103)
  for (let i = 0; i < 16; i++) {
    const x = i / 16
    line(gold, 0.006, [x, 0.617], [x + 0.03125, 0.563], [x + 0.0625, 0.617])
  }
  for (const y of [0.557, 0.618, 0.641]) line(gold, 0.01, [0, y], [1, y])
  line(lit, 0.004, [0, 0.621], [1, 0.621])
  for (let j = 0; j < 17; j++) dot('#ffffbb', j / 16, 0.616, 0.004)
}
