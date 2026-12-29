import { communityPrint } from './prints.js'
const tau = Math.PI * 2
const { cos, sin, pow, PI } = Math
const size = 1280
function sheet(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}
function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function grain() {
  const cv = sheet(512, 512),
    ctx = cv.getContext('2d'),
    data = ctx.createImageData(512, 512),
    rand = random(3)
  for (let i = 0; i < data.data.length; i += 4) {
    data.data[i] = rand() * 255
    data.data[i + 1] = rand() * 255
    data.data[i + 2] = rand() * 255
    data.data[i + 3] = 255
  }
  ctx.putImageData(data, 0, 0)
  return cv
}
function signal(c, study = false) {
  c.fillStyle = study ? '#132eb7' : '#faf9f4'
  c.fillRect(0, 0, 1, 1)
  c.lineCap = 'round'
  for (let side = 0; side < 2; side++) {
    const N = study ? 76 : side ? 112 : 136
    for (let i = 0; i <= N; i++) {
      const t = i / N
      c.strokeStyle = study ? (side ? '#94c5ff' : '#fdf7ed') : '#171717'
      c.lineWidth = side ? 0.0015 : 0.0026
      c.beginPath()
      c.moveTo(-0.05, 0.24 + t * 0.57)
      if (study) {
        c.moveTo(-0.04, 0.1 + t * 0.81)
        c.bezierCurveTo(0.49, 0.1 + t * 0.81, 0.31, side ? 1.25 - t : 1.36 - t, 0.59, 0.84 - t * 0.76)
        c.bezierCurveTo(0.78, 0.02 + t * 0.44, 0.82, 1.15 - t * 0.7, 1.07, 0.61 - t * 0.44)
      } else if (!side) {
        c.bezierCurveTo(0.26, 0.27 + t * 0.76, 0.29, -0.15 + t * 0.81, 0.51, 0.16 + t * 0.64)
        c.bezierCurveTo(0.64, 0.38 + t * 0.62, 0.67, 0.93 - t * 0.84, 1.06, 0.52 - t * 0.33)
      } else {
        c.moveTo(-0.04, 0.44 + t * 0.37)
        c.bezierCurveTo(0.25, 0.16 + t * 0.8, 0.32, 0.86 - t * 0.76, 0.59, 0.49 - t * 0.33)
        c.bezierCurveTo(0.82, -0.06 + t * 1.06, 0.72, 0.92 - t * 0.32, 1.09, 0.87 - t * 0.63)
      }
      c.stroke()
    }
  }
}
function turns(c, study = false) {
  const rand = random(study ? 831 : 386)
  c.fillStyle = study ? '#e4ecdc' : '#092e28'
  c.fillRect(0, 0, 1, 1)
  const gradient = c.createLinearGradient(0, 1, 0.6, 0)
  gradient.addColorStop(0, study ? '#00281b' : '#127c5f')
  gradient.addColorStop(0.52, study ? '#0b512f' : '#61f6a8')
  gradient.addColorStop(1, study ? '#45895f' : '#ecffb9')
  c.strokeStyle = gradient
  c.lineCap = 'round'
  function grow(x, y, a, len, depth) {
    let da = (rand() - 0.5) * 0.6,
      a2 = a + da
    const X = x + len * cos(a2),
      Y = y + len * sin(a2)
    const count = 1 + Math.round((depth * depth) / 6)
    for (let j = 0; j < count; j++) {
      const d = depth * 0.0029 * (rand() - 0.5)
      c.lineWidth = 0.0006 + rand() * 0.001
      c.globalAlpha = rand() * 0.58 + 0.33
      c.beginPath()
      c.moveTo(x + sin(a) * d, y - cos(a) * d)
      c.quadraticCurveTo(
        x + len * 0.58 * cos(a) + sin(a2) * d,
        y + len * 0.58 * sin(a) - cos(a2) * d,
        X + sin(a2) * d,
        Y - cos(a2) * d
      )
      c.stroke()
    }
    if (depth > 0) {
      grow(X, Y, a2 + 0.16 + 0.35 * rand(), len * (0.67 + 0.23 * rand()), depth - 1)
      grow(X, Y, a2 - 0.16 - 0.35 * rand(), len * (0.67 + 0.23 * rand()), depth - 1)
    }
  }
  for (let i = 0; i < 4; i++) grow(0.34, 0.99 + i * 0.047, -PI * 0.49 + (i - 1.5) * 0.22, 0.22, 10)
  c.globalAlpha = 1
}
function sequence(c, study = false) {
  c.fillStyle = study ? '#191432' : '#150e18'
  c.fillRect(0, 0, 1, 1)
  for (let i = 0; i < 32; i++) {
    const t = i / 31,
      w = 0.025,
      x = 0.044 + t * 0.885,
      y = 0.39 - 0.19 * cos(PI * (t * 2.1 + 0.36))
    const g = c.createLinearGradient(0, 0, 0, 1)
    const offset = i > 16 ? 0.21 : 0.09
    g.addColorStop(0, '#130e19')
    g.addColorStop(Math.max(0.03, y - 0.26), '#542127')
    g.addColorStop(y - 0.067, '#f24e17')
    g.addColorStop(y, '#ffd981')
    g.addColorStop(y + 0.023, '#fff0ca')
    g.addColorStop(y + 0.037, '#f18331')
    g.addColorStop(y + offset, '#79232b')
    g.addColorStop(Math.min(0.985, y + 0.4), '#1d1121')
    g.addColorStop(1, '#130e19')
    if (study) {
      const sky = c.createLinearGradient(0, 0, 0, 1)
      ;[
        '#191432',
        '#38248d',
        '#936cdd',
        '#ffc2b7',
        '#ffeac9',
        '#9264d1',
        '#28186f',
        '#191432'
      ].forEach((s, k) => sky.addColorStop([0, 0.09, y - 0.075, y, y + 0.07, y + 0.13, 0.81, 1][k], s))
      c.fillStyle = sky
    } else c.fillStyle = g
    c.fillRect(x, 0.035, w, 0.93)
  }
}
function assembly(c) {
  const red = '#f14114',
    paper = '#f9e7c8',
    black = '#1b1d19'
  c.fillStyle = red
  c.fillRect(0, 0, 1, 1)
  c.fillStyle = black
  c.beginPath()
  c.arc(0.5, 0.48, 0.4, 0, tau)
  c.fill()
  c.fillStyle = paper
  c.beginPath()
  c.arc(0.5, 0.48, 0.4, -PI / 2, PI / 2)
  c.fill()
  c.fillStyle = red
  c.beginPath()
  c.arc(0.5, 0.48, 0.205, PI / 2, PI * 1.5)
  c.fill()
  for (let i = 0; i < 29; i++) {
    c.fillStyle = i % 2 ? red : paper
    c.beginPath()
    c.moveTo(0.5, 0.48)
    c.arc(0.5, 0.48, 0.4, PI / 2 + (i * PI) / 58, PI / 2 + ((i + 1) * PI) / 58 + 0.002)
    c.fill()
  }
  c.fillStyle = red
  c.fillRect(0.5, 0.48, 0.5, 0.52)
  c.fillStyle = black
  c.fillRect(0.5, 0.48, 0.4, 0.4)
  c.fillStyle = paper
  c.beginPath()
  c.arc(0.5, 0.48, 0.2, 0, PI / 2)
  c.lineTo(0.5, 0.48)
  c.fill()
  c.fillStyle = red
  c.beginPath()
  c.arc(0.5, 0.48, 0.112, 0, tau)
  c.fill()
}
function study(c) {
  c.fillStyle = '#e8e6df'
  c.fillRect(0, 0, 1, 1)
  for (let i = 0; i < 200; i++) {
    const a = (tau * i) / 200
    c.beginPath()
    c.ellipse(0.5 + 0.25 * cos(a), 0.5 + 0.19 * sin(a), 0.17, 0.108, a * 1.5 + 0.4, 0, tau)
    c.strokeStyle = '#123be1'
    c.lineWidth = 0.005
    c.stroke()
  }
}
export function makeArt(i, slug = 'engineer') {
  const cv = sheet(size, size),
    c = cv.getContext('2d')
  c.scale(size, size)
  if (slug === 'community') communityPrint(c, i, false, random)
  else [study, signal, turns, sequence, assembly][i](c)
  return cv
}
// Alternate color and shape studies for the four longer spans of wall.
export function companion(i, slug = 'engineer') {
  const cv = sheet(864, 864),
    c = cv.getContext('2d')
  c.scale(864, 864)
  if (slug === 'community') {
    communityPrint(c, i, true, random)
    return cv
  }
  if (i === 1) signal(c, true)
  if (i === 2) {
    c.translate(1, 1)
    c.rotate(PI)
    turns(c, true)
  }
  if (i === 3) {
    c.translate(1, 0)
    c.rotate(PI / 2)
    sequence(c, true)
  }
  if (i === 4) {
    c.fillStyle = '#ffe5b4'
    c.fillRect(0, 0, 1, 1)
    for (let k = 0; k < 6; k++) {
      const x = (k % 2) * 0.39 + 0.305,
        y = Math.floor(k / 2) * 0.26 + 0.24
      c.beginPath()
      c.fillStyle = ['#252622', '#ff4a18', '#ef9716', '#252622', '#ff4a18', '#ef9716'][k]
      c.arc(x, y, 0.185, k % 2 ? -PI / 2 : PI / 2, k % 2 ? PI / 2 : PI * 1.5)
      c.closePath()
      c.fill()
    }
  }
  return cv
}
export function plaque(i, works) {
  const cv = sheet(520, 344),
    c = cv.getContext('2d')
  c.fillStyle = '#f6f4ed'
  c.fillRect(0, 0, 520, 344)
  c.fillStyle = '#151515'
  c.font = '500 25px Mono, monospace'
  c.fillText('0' + (i + 1) + '    /    05', 28, 46)
  c.fillRect(28, 68, 464, 2)
  c.font = 'bold 43px Manrope, sans-serif'
  c.fillText(works[i].title, 26, 135, 465)
  c.font = '500 27px Manrope, sans-serif'
  c.fillText(works[i].role, 28, 177, 465)
  c.font = 'italic 26px Georgia'
  c.fillText(works[i].label, 28, 260)
  c.font = '400 23px Manrope, sans-serif'
  c.fillText(works[i].type, 28, 302)
  return cv
}
