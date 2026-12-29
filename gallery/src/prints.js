// All coordinates are in the unit square. The smaller canvases use
// alternate arrangements of the same motifs as the main prints.
const { PI, cos, sin, floor, sqrt } = Math
const tau = PI * 2
const ink = '#161b25',
  paper = '#ffeaca',
  coral = '#e04926',
  blue = '#224ead',
  green = '#006952',
  yellow = '#ffb214'
export function communityPrint(c, index, alt, random) {
  const rand = random(8368 + 31 * index + Number(alt))
  function box(color, x = 0, y = 0, w = 1, h = 1) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function disc(color, x, y, r, ry = r, angle = 0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, r, ry, angle, 0, tau)
    c.fill()
  }
  function path(color, width, draw) {
    c.strokeStyle = color
    c.lineWidth = width
    c.beginPath()
    draw()
    c.stroke()
  }
  const paints = [coral, blue, yellow, green, ink, paper]
  box(paper)
  if (index === 0) {
    path(ink, 0.012, () => {
      c.moveTo(0.5, 0)
      c.lineTo(0.5, 0.25)
      c.lineTo(0.18, 0.29)
      c.lineTo(0.18, 0.74)
      c.moveTo(0.5, 0.25)
      c.lineTo(0.82, 0.21)
      c.lineTo(0.82, 0.42)
      c.moveTo(0.43, 0.26)
      c.lineTo(0.43, 0.56)
    })
    disc(coral, 0.22, 0.72, 0.2, 0.12, 0.7)
    disc(blue, 0.7, 0.45, 0.23, 0.12, -0.7)
    disc(yellow, 0.48, 0.59, 0.11)
  } else if (index === 1) {
    if (alt) box(blue)
    for (let k = 0; k < 4; k++) {
      const x = (k % 2) * 0.5 + 0.25,
        y = floor(k / 2) * 0.5 + 0.25
      const fill = (alt ? [yellow, coral, paper, ink] : [green, yellow, blue, coral])[k]
      c.save()
      c.translate(x, y)
      if ((k === 1 || k === 2) !== alt) c.rotate(PI)
      c.beginPath()
      c.arc(0, 0, 0.245, PI, tau)
      c.lineTo(0.245, 0.25)
      c.lineTo(-0.245, 0.25)
      c.closePath()
      c.fillStyle = fill
      c.fill()
      disc(alt ? blue : paper, 0, 0.02, 0.11)
      box(alt ? blue : paper, -0.11, 0.02, 0.22, 0.24)
      c.restore()
    }
  } else if (index === 2) {
    box(alt ? '#712932' : coral)
    const n = alt ? 125 : 230
    for (let i = 1; i < n; i++) {
      const r = 0.49 * sqrt(i / n),
        a = i * 2.39996,
        x = 0.5 + r * cos(a),
        y = 0.5 + r * sin(a)
      disc(
        [paper, yellow, ink, alt ? coral : '#ffb994'][floor(((((a % tau) + tweak(r)) % tau) * 4) / tau)],
        x,
        y,
        alt ? 0.03 : 0.022,
        0.009 + 0.01 * rand(),
        a
      )
    }
  } else if (index === 3) {
    box(alt ? yellow : blue)
    for (let j = 0; j < 4; j++) {
      const x = j * 0.25
      box([coral, paper, ink, green][j], x, 0.16 + 0.17 * (j % 2), 0.25, 0.5)
    }
    for (let k = 0; k < 13; k++) {
      path(alt ? blue : yellow, 0.011, () => {
        for (let j = 0; j < 420; j++) {
          const x = j / 419
          c.lineTo(x, 0.37 + 0.23 * cos(PI * x * 4) + k * 0.021)
        }
      })
    }
  } else if (index === 4) {
    if (alt) box(green)
    for (let i = 0; i < 11; i++) {
      const a = (i * tau) / 11
      const color = paints[(i + (alt ? 3 : 0)) % 5]
      c.save()
      c.translate(0.5, 0.5)
      c.rotate(a)
      c.beginPath()
      c.moveTo(0.114, 0)
      c.bezierCurveTo(0.2, -0.03, 0.38, -0.23, 0.48, -0.08)
      c.bezierCurveTo(0.57, 0.09, 0.28, 0.14, 0.114, 0)
      c.fillStyle = color
      c.fill()
      c.restore()
    }
    disc(alt ? paper : ink, 0.5, 0.5, 0.09)
  }
  // Fine pigment variation gives the blocks of solid ink a paper surface.
  const pixels = c.getImageData(0, 0, c.canvas.width, c.canvas.height)
  for (let k = 0; k < pixels.data.length; k += 4) {
    const v = (rand() - 0.5) * 13
    for (let j = 0; j < 3; j++) pixels.data[k + j] += v
  }
  c.putImageData(pixels, 0, 0)
}
function tweak(r) {
  return 1.6 + 1.5 * sin(r * 12)
}
