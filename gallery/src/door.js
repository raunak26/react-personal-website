import * as T from 'three'
import { rooms } from './data.js'
import { heading, spacing, halfWidth, spring, reveal } from './route.js'
import { lining, thresholdFloor } from './finishes.js'

// Sweep a stepped casing around the arch. The side jambs extend down
// into the floor and the return meets the other room at the center joint.
export function casing() {
  const path = [
    [0.168, 9.08],
    [0.168, reveal + 0.033],
    [0.14, reveal],
    [0.032, reveal],
    [0, reveal + 0.033],
    [0, spacing / 2]
  ]
  const pts = [],
    uv = [],
    tris = []
  const count = 72
  const length = spring * 2 + Math.PI * halfWidth
  for (let j = 0; j < path.length; j++) {
    const [extra, depth] = path[j]
    const r = halfWidth + extra
    const row = count + 3
    for (let i = 0; i < row; i++) {
      const t = Math.min(1, Math.max(0, (i - 1) / count))
      const a = Math.PI * t
      const bottom = i === 0 || i === row - 1
      pts.push(-r * Math.cos(a), bottom ? -0.013 : spring + r * Math.sin(a), -depth)
      uv.push(bottom ? (i ? length : 0) : spring + a * halfWidth, depth - reveal - extra)
      const k = j * row + i
      if (j && i) tris.push(k - row - 1, k - row, k, k - row - 1, k, k - 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(tris)
  geo.computeVertexNormals()
  return geo
}

export function doorway(angle, material, arch) {
  const door = new T.Group()
  door.rotation.y = -angle
  door.add(new T.Mesh(arch, material(lining)))
  const length = spacing / 2 - reveal
  const floor = new T.Mesh(new T.PlaneGeometry(halfWidth * 2, length), material(thresholdFloor))
  floor.position.set(0, 0.003, -reveal - length / 2)
  floor.rotation.x = -Math.PI / 2
  door.add(floor)
  // The pick surface includes the sweep of the arch, not its outer corners.
  const hole = new T.Shape()
  hole.moveTo(-halfWidth, 0)
  hole.lineTo(-halfWidth, spring)
  hole.absarc(0, spring, halfWidth, Math.PI, 0, true)
  hole.lineTo(halfWidth, 0)
  hole.closePath()
  const target = new T.Mesh(
    new T.ShapeGeometry(hole, 36),
    new T.MeshBasicMaterial({ side: T.DoubleSide })
  )
  target.position.z = -spacing / 2
  target.visible = false
  door.add(target)
  return { door, target, floor }
}

// These letters are printed directly on the curved plaster in the wall
// shader, so they receive the same lighting and mirror image as the wall.
export function wayfinding(community) {
  const cv = document.createElement('canvas')
  cv.width = 1024
  cv.height = 512
  const c = cv.getContext('2d')
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 1024, 512)
  c.fillStyle = '#191816'
  const destination = community ? 0 : 1
  c.font = '500 186px Manrope, sans-serif'
  c.fillText(String(destination + 1).padStart(2, '0'), 40, 182)
  c.font = '600 104px Manrope, sans-serif'
  const lines = rooms[destination].name.split(' ')
  lines.forEach((word, i) => c.fillText(word, 48, 322 + 114 * i, 928))
  c.translate(-32, -53)
  c.lineWidth = 12
  c.strokeStyle = c.fillStyle
  c.beginPath()
  c.moveTo(529, 167)
  c.lineTo(375, 167)
  c.lineTo(434, 108)
  c.moveTo(375, 167)
  c.lineTo(434, 226)
  c.stroke()
  const tex = new T.CanvasTexture(cv)
  tex.anisotropy = 6
  return tex
}

export const axis = new T.Vector2(Math.sin(heading), -Math.cos(heading))
