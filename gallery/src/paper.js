// All print compositions use a unit square, even at thumbnail resolution.
export const tau = 2 * Math.PI

export function ink(c) {
  function rect(color, x = 0, y = 0, w = 1, h = 1) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function dot(color, x, y, r, ry = r, angle = 0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, r, ry, angle, 0, tau)
    c.fill()
  }
  function path(points) {
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x, y)
  }
  function poly(color, ...points) {
    path(points)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  function line(color, width, ...points) {
    path(points)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function wash(...colors) {
    const g = c.createLinearGradient(0, 0, 0, 1)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    rect(g)
  }
  function glow(color, x, y, r) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    rect(g, x - r, y - r, 2 * r, 2 * r)
  }
  return { rect, dot, line, poly, wash, glow }
}
