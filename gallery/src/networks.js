import { ink, tau } from './paper.js'

const { sin, cos, sqrt, PI } = Math

// Two dendritic fields with a narrow space between them. The companion
// isolates the strands that pass through the gap, like turns of speech.
export function conversation(c, alt, rand) {
  const { wash, glow, dot, line } = ink(c)
  wash('#06122c', '#052c37', '#070e22')
  c.globalCompositeOperation = 'lighter'
  const cyan = '#31caff',
    mint = '#50f6b8'
  for (let i = 0; i < 1400; i++) {
    dot(i % 2 ? '#1c92877c' : '#70d6ff55', rand(), rand(), 0.0003 + rand() ** 4 * 0.0018)
  }
  if (alt) {
    for (let i = 0; i < 280; i++) {
      const v = i / 279
      const trace = []
      for (let j = 0; j <= 100; j++) {
        const x = j * 0.01
        const y =
          0.5 +
          0.36 * sin(tau * (1.25 * x + 0.23 * v)) * (0.52 + 0.48 * cos(v * PI)) +
          0.48 * (v - 0.5)
        trace.push([x, y])
      }
      line(i % 2 ? '#1ab2f633' : '#38f2ad44', 0.0009, ...trace)
      const [x, y] = trace[Math.floor(rand() * trace.length)]
      dot(i % 2 ? mint : cyan, x, y, 0.001 + rand() * 0.003)
    }
    return
  }
  function neuron(x, y, color, dir) {
    glow(color + '56', x, y, 0.32)
    function branch(x0, y0, a, length, depth) {
      const x = x0 + cos(a) * length,
        y = y0 + sin(a) * length
      if (Math.max(x, y) > 1.17 || Math.min(x, y) < -0.17) return
      const points = [[x0, y0]]
      for (let i = 1; i < 8; i++) {
        const v = i / 8,
          drift = length * (rand() - 0.5) * 0.18
        points.push([x0 + (x - x0) * v + drift, y0 + (y - y0) * v + drift * 0.72])
      }
      points.push([x, y])
      line(color + '32', 0.0011 + depth * 0.0015, ...points)
      line(color + 'b5', 0.0005 + depth * 0.0003, ...points)
      dot(color + 'cc', x, y, 0.001 + 0.00065 * depth)
      if (rand() < 0.14) glow(color + 'bb', x, y, 0.014)
      if (depth > 0)
        for (const side of [-1, 1]) {
          branch(x, y, a + side * (0.21 + 0.83 * rand()), length * (0.56 + rand() * 0.3), depth - 1)
        }
    }
    for (let i = 0; i < 12; i++) {
      const a = dir + (i - 5.5) * 0.44
      branch(x, y, a, 0.068 + 0.043 * rand(), 5)
    }
    glow(color, x, y, 0.11)
    glow('#fffcc5', x, y, 0.045)
    dot('#cfffd4', x, y, 0.012)
  }
  for (let i = 0; i < 125; i++) {
    const a = rand() - 0.5
    c.beginPath()
    c.moveTo(0.247, 0.632)
    c.bezierCurveTo(0.52, 0.9 + a * 0.46, 0.43, 0.11 + a * 0.57, 0.754, 0.358)
    c.strokeStyle = i % 2 ? '#52ceff37' : '#95ffab31'
    c.lineWidth = 0.0005 + rand() * 0.0014
    c.stroke()
  }
  neuron(0.247, 0.632, cyan, PI - 0.4)
  neuron(0.754, 0.358, mint, -0.4)
}

// A profile built from the same point marks as its companion scatter plot.
export function constellation(c, alt, rand) {
  const { dot, line, glow, wash } = ink(c)
  wash('#130f37', '#381540', '#641635')
  glow('#ce2f6580', 0.38, 0.39, 0.54)
  for (let i = 0; i < 1050; i++) {
    dot('#ffdeb991', rand(), rand(), 0.0002 + 0.0014 * rand() ** 5)
  }
  const gems = ['#f95d84', '#ffb16a', '#ffe6ab', '#fe6e4f', '#da96ff']
  if (alt) {
    // One mark per percentage point on a 100-unit starting scale.
    for (const [n, x, y, r] of [
      [100, 0.335, 0.37, 0.27],
      [185, 0.614, 0.605, 0.367]
    ]) {
      const stars = []
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996,
          rad = r * sqrt((i + 0.5) / n)
        stars.push([x + rad * cos(a), y + rad * sin(a)])
      }
      for (const [i, p] of stars.entries()) {
        if (i > 13) line('#ffc58269', 0.0013, stars[i - 13], p)
        dot(n === 100 ? '#ffa15c' : gems[i % 5], ...p, 0.005 + rand() ** 3 * 0.011)
      }
    }
    return
  }
  // Dense light on the outline of the face gives way to orbital arcs.
  const profile = new Path2D(
    'M.17 1 Q.43 .9 .332 .726 C.254 .636 .14 .581 .188 .36 C.265 .012 .738 .003 .758 .366 Q.76 .405 .745 .427 Q.738 .442 .813 .506 Q.827 .526 .76 .54 L.766 .572 L.735 .59 Q.77 .607 .736 .624 Q.75 .693 .702 .696 L.596 .684 Q.547 .876 .875 1 Z'
  )
  c.save()
  c.clip(profile)
  glow('#ff8e56e8', 0.78, 0.43, 0.53)
  glow('#ff5796c4', 0.54, 0.78, 0.28)
  const nodes = []
  for (let j = 0; j < 37; j++) {
    for (let i = 0; i < 42; i++) {
      const x = (i + rand()) / 42,
        y = (j + rand()) / 37
      const n = nodes.length
      if (i > 0) line('#fff0e475', 0.00075, [x, y], nodes[n - 1])
      if (j > 0) line('#ffbfaaaf', 0.0008, [x, y], nodes[n - 42])
      if (j > 0 && i > 0) line('#ffc78a69', 0.0008, [x, y], nodes[n - 43])
      nodes.push([x, y])
      dot(gems[n % 5], x, y, 0.0018 + rand() ** 4 * 0.0054)
    }
  }
  // Contours curve into the brow and sweep down the neckline.
  for (let i = 0; i < 83; i++) {
    const t = i / 82
    c.beginPath()
    c.moveTo(0.2 + t * 0.73, 0)
    c.bezierCurveTo(0.15 + t * 0.57, 0.46, 0.09 + t * 0.67, 0.59, 0.41 + 0.5 * t, 1)
    c.strokeStyle = '#ffd199a3'
    c.lineWidth = 0.001
    c.stroke()
  }
  c.restore()
  c.strokeStyle = '#ffdaa8'
  c.lineWidth = 0.003
  c.stroke(profile)
  for (let i = 0; i < 560; i++) {
    const a = i * 2.39996,
      r = 0.409 * sqrt(i / 560)
    const x = 0.351 + r * cos(a),
      y = 0.43 + r * sin(a)
    if (x > 0.52 - 0.072 * sin(y * 9)) continue
    dot(gems[i % 5], x, y, 0.0014 + 0.01 * rand() ** 2)
    if (i % 12 === 0) glow('#ff598dd9', x, y, 0.038)
  }
  for (let i = 0; i < 16; i++) {
    const a = tau * rand(),
      r = 0.37 * rand()
    const x = 0.37 + r * cos(a),
      y = 0.416 + r * sin(a)
    const size = 0.008 + 0.016 * rand()
    glow('#ffc77b', x, y, size * 2.3)
    dot('#fff5ce', x, y, size, 0.0018)
    dot('#fff5ce', x, y, 0.0016, size)
  }
}
