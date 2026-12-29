import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { paneSize, paneStep } from './studies.js'
import { clamp, mix, smooth } from './walk.js'
import { tour, adjacent, heading, spring, halfWidth, spacing } from './route.js'
import { casing, doorway, wayfinding, axis } from './door.js'
import * as shader from './finishes.js'
import { centerpiece } from './objects.js'
import { grain, plaque, companion } from './art.js'

const { PI, sin, cos, max, min } = Math
const radius = 9,
  roof = 5.81
// Physical artwork, owning exhibit, dimensions. A study opens the same
// professional story as its main print, with the selected canvas in view.
const exhibits = [0, 1, 2, 3, 4, 1, 2, 3, 4]
export const owner = i => exhibits[i]
export const angles = [0, 46, 126, 234, 302, 79, 154, 205, 276].map(a => (a * PI) / 180)
export const widths = [0, 2.786, 2.786, 2.786, 2.786, 2.54, 2.96, 2.15, 2.34]
const heights = [0, 2.786, 2.786, 2.786, 2.786, 2.08, 2.12, 2.62, 2.46]
const polar = (a, r) => new T.Vector2(r * sin(a), -r * cos(a))
const p3 = (a, r, h) => new T.Vector3(r * sin(a), h, -r * cos(a))
const shortest = a => Math.atan2(sin(a), cos(a))

// When a print is across the room, follow the short arc around the
// pedestal. Keep looking at the piece as the camera approaches it.
export function detailPose(eye, yaw, pitch, destination, target, t) {
  const bearing = v => Math.atan2(v.x, -v.z)
  const radiusOf = v => Math.hypot(v.x, v.z)
  const start = bearing(eye)
  const angle = start + shortest(bearing(destination) - start) * t
  const position = p3(angle, mix(radiusOf(eye), radiusOf(destination), t), mix(eye.y, destination.y, t))
  const initial = target.clone().sub(eye)
  const toward = target.clone().sub(position)
  const heading = bearing(toward) + shortest(yaw - bearing(initial)) * (1 - t)
  const elevation = mix(pitch, Math.atan2(toward.y, radiusOf(toward)), t)
  const focus = p3(heading, cos(elevation), sin(elevation)).add(position)
  return { position, focus }
}

export const NEXT_DOOR = 9
export const PREV_DOOR = 10

// The robot's target includes the tips of the antenna and lower claw.
// A stationary volume keeps the gaps between moving parts selectable.
export function sculptureTarget(community) {
  const geometry = new T.SphereGeometry(community ? 1.69 : 1.47, 24, 24)
  const hit = new T.Mesh(geometry, new T.MeshBasicMaterial())
  hit.position.y = community ? 2.08 : 1.8
  hit.visible = false
  return hit
}

// Use viewport CSS pixels for both the tap and the canvas, independently
// of the WebGL drawing buffer and the phone's pixel density.
export function makePicker(canvas, camera, hits) {
  const ray = new T.Raycaster()
  const objects = [...hits.keys()]
  const offsets = Array.from({ length: 8 }, (_, i) => [cos((i * PI) / 4), sin((i * PI) / 4)])
  return function pick(x, y, touch = false) {
    const { left, top, width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return -1
    function at(dx, dy) {
      ray.setFromCamera(
        { x: (2 * (x - left + dx)) / width - 1, y: 1 - (2 * (y - top + dy)) / height },
        camera
      )
      const hit = ray.intersectObjects(objects, false)[0]
      return hit ? hits.get(hit.object) : -1
    }
    // Always honor a direct hit, including a doorway in front of a print.
    const exact = at(0, 0)
    if (!touch || exact >= 0) return exact
    for (const r of [6, 12]) {
      for (const [dx, dy] of offsets) {
        const nearby = at(r * dx, r * dy)
        if (nearby >= 0 && nearby < NEXT_DOOR) return nearby
      }
    }
    return -1
  }
}

export function makeGallery(canvas, rooms) {
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  })
  gl.setClearColor(0xf5f4f1)
  gl.autoClear = false
  const reflection = new T.WebGLRenderTarget(600, 338, {
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true
  })
  const res = new T.Vector2()
  const views = rooms.map(data => makeRoom(canvas, data, gl, reflection, res))
  views[0].connect(views[1])
  views[1].connect(views[0])
  return views
}

function makeRoom(canvas, { images, slug, works }, gl, reflection, res) {
  const scene = new T.Scene()
  const cam = new T.PerspectiveCamera(48, 1, 0.045, 55),
    reflectedCam = cam.clone()
  let neighbor
  const art = angles.slice(1).map((a, k) => {
    const p = polar(a, radius)
    return new T.Vector4(p.x, p.y, widths[k + 1] * 0.5, heights[k + 1] * 0.5)
  })
  const noise = new T.CanvasTexture(grain())
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.minFilter = T.LinearFilter
  const community = slug === 'community'
  const { obj, contact } = centerpiece(slug)
  const rotation = new T.Vector2(1, 0)
  const incoming = { value: true },
    outgoing = { value: true }
  const material = shader.finishes({
    community: { value: community },
    incoming,
    outgoing,
    axis: { value: axis },
    wayfinding: { value: wayfinding(community) },
    radius: { value: radius },
    roof: { value: roof },
    art: { value: art },
    grit: { value: noise },
    resolution: { value: res },
    contact: { value: contact },
    rotation: { value: rotation },
    reflected: { value: reflection.texture }
  })
  function mesh(parent, geometry, mat, x, y, z) {
    const obj = new T.Mesh(geometry, mat)
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  const solid = (r, g, b) => material(shader.solid, { tint: new T.Vector3(r, g, b) })
  const stone = solid(0.87, 0.84, 0.79),
    dark = solid(0.14, 0.13, 0.12),
    brass = community ? solid(0.43, 0.22, 0.11) : solid(0.36, 0.307, 0.23)
  const light = solid(1.52, 1.49, 1.28)
  const print = cv => {
    const tex = new T.CanvasTexture(cv)
    tex.anisotropy = min(8, gl.capabilities.getMaxAnisotropy())
    return material(shader.paint, { painting: tex })
  }
  const cylinder = (r, h, y, mat, open = true) =>
    mesh(scene, new T.CylinderGeometry(r, r, h, 256, 1, open), mat, 0, y, 0)
  function ring(r1, r2, y, mat) {
    const o = mesh(scene, new T.RingGeometry(r1, r2, 256), mat, 0, y, 0)
    o.rotation.x = -PI / 2
    return o
  }
  cylinder(radius, roof + 0.06, roof / 2, material(shader.wall))
  ring(5.42, 9.02, roof, material(shader.ceiling))
  cylinder(5.421, 0.52, roof + 0.25, material(shader.lightwell))
  ring(0, 5.44, roof + 0.5, material(shader.skylight))
  if (community) {
    const wood = solid(0.72, 0.43, 0.235)
    for (let i = -5; i <= 5; i++) {
      const z = i * 0.96
      const beam = mesh(
        scene,
        new T.BoxGeometry(2 * Math.sqrt(5.42 * 5.42 - z * z), 0.25, 0.081),
        wood,
        0,
        roof + 0.22,
        z
      )
      beam.rotation.y = 0.35
      beam.position.x = z * sin(0.35)
      beam.position.z = z * cos(0.35)
    }
  }
  const floor = ring(0, 9.04, 0, material(shader.floor))
  const arch = casing()
  const exit = doorway(heading, material, arch),
    entry = doorway(PI, material, arch)
  scene.add(exit.door, entry.door)
  const base = material(shader.plinth)
  const plinth = cylinder(1.63, 0.58, 0.35, base, false)
  // The renderer already culls meshes in both the direct and mirror views.
  // Keep animating if either can see the sculpture or its contact shadow.
  let sculptureVisible = false
  const inView = () => {
    sculptureVisible = true
  }
  plinth.onBeforeRender = inView
  obj.traverse(part => {
    if (part.isMesh) part.onBeforeRender = inView
  })
  const foot = cylinder(1.565, 0.062, 0.031, base, false)
  const hits = new Map([
    [exit.target, NEXT_DOOR],
    [entry.target, PREV_DOOR],
    [exit.door.children[0], NEXT_DOOR],
    [entry.door.children[0], PREV_DOOR],
    [plinth, 0],
    [foot, 0]
  ])
  const hit = sculptureTarget(community)
  scene.add(hit)
  const targets = [hit]
  hits.set(hit, 0)
  scene.add(obj)
  for (let i = 1; i < angles.length; i++) {
    const a = angles[i]
    const group = new T.Group()
    group.position.copy(p3(a, radius - 0.128, 2.02))
    group.rotation.y = -a
    scene.add(group)
    const width = widths[i],
      height = heights[i],
      labelX = width / 2 + 0.4
    const frame = mesh(group, new T.BoxGeometry(width, height, 0.11), brass, 0, 0, 0.055)
    hits.set(frame, i)
    mesh(group, new T.BoxGeometry(width - 0.032, height - 0.032, 0.006), dark, 0, 0, 0.11)
    const content = i <= 4 ? images[i] : companion(owner(i), slug)
    const panel = mesh(
      group,
      new T.PlaneGeometry(width - 0.064, height - 0.064),
      print(content),
      0,
      0,
      0.115
    )
    targets.push(panel)
    hits.set(panel, i)
    if (!community && i === 1) {
      const span = width - 0.064
      const side = span * paneSize
      const glass = material(shader.glass, { painting: panel.material.uniforms.painting.value })
      // Sample the same print across four bevelled blocks, leaving the
      // shadows on the backing so the edges shift as the viewer passes.
      for (const dx of [-0.5, 0.5]) {
        for (const dy of [-0.5, 0.5]) {
          const x = dx * paneStep
          const y = dy * paneStep
          const block = new RoundedBoxGeometry(side, side, 0.094, 3, 0.022)
          const { position, uv } = block.attributes
          for (let j = 0; j < position.count; j++) {
            uv.setXY(j, 0.5 + x + position.getX(j) / span, 0.5 + y + position.getY(j) / span)
          }
          hits.set(mesh(group, block, glass, x * span, y * span, 0.163), i)
        }
      }
    }
    const plaqueZ = radius - 0.128 - Math.sqrt((radius - 0.018) ** 2 - (labelX + 0.231) ** 2)
    mesh(group, new T.BoxGeometry(0.462, 0.306, 0.021), stone, labelX, -0.81, plaqueZ + 0.011)
    hits.set(
      mesh(
        group,
        new T.PlaneGeometry(0.46, 0.304),
        print(plaque(owner(i), works)),
        labelX,
        -0.81,
        plaqueZ + 0.023
      ),
      i
    )
    const p = new T.Group()
    scene.add(p)
    p.position.copy(p3(a, 7.15, roof - 0.08))
    p.rotation.y = -a
    mesh(p, new T.CylinderGeometry(0.039, 0.039, 0.14, 16), dark, 0, 0.016, 0)
    const fixture = new T.Group()
    p.add(fixture)
    fixture.rotation.x = 0.53
    mesh(fixture, new T.CylinderGeometry(0.103, 0.101, 0.237, 24), stone, 0, -0.125, 0)
    mesh(fixture, new T.CylinderGeometry(0.095, 0.095, 0.016, 24), dark, 0, -0.243, 0)
    mesh(fixture, new T.CylinderGeometry(0.071, 0.071, 0.019, 24), light, 0, -0.245, 0)
  }
  let w,
    h,
    aimBias = 0
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    gl.setPixelRatio(min(devicePixelRatio, 2, Math.sqrt(3100000 / (w * h))))
    gl.setSize(w, h, false)
    gl.getDrawingBufferSize(res)
    reflection.setSize(Math.floor(res.x * 0.48), Math.floor(res.y * 0.48))
    cam.aspect = w / h
  }
  resize()
  const projection = new T.Matrix4()
  const frustum = new T.Frustum()
  const portalCam = cam.clone()
  const portalFocus = new T.Vector3()
  const opening = new T.Sphere(new T.Vector3(), Math.hypot(halfWidth, (spring + halfWidth) / 2))
  const corner = new T.Vector3()
  const clip = new T.Vector4()
  const full = new T.Vector4()
  // Clip the next room to the projected doorway. In the passage itself
  // the eye can straddle the center plane, so retain the whole viewport.
  function aperture(view, dir, parent, mirror) {
    const distance = spacing / 2
    const x = dir > 0 ? axis.x * distance : 0,
      z = dir > 0 ? axis.y * distance : distance
    opening.center.set(x, (spring + halfWidth) / 2, z)
    if (view.position.distanceTo(opening.center) < opening.radius + 0.15) return clip.copy(parent)
    if (!frustum.intersectsSphere(opening)) return null
    const width = mirror ? reflection.width : res.x,
      height = mirror ? reflection.height : res.y
    let x0 = width,
      y0 = height,
      x1 = 0,
      y1 = 0
    for (const side of [-halfWidth, halfWidth])
      for (const y of [0, spring + halfWidth]) {
        corner
          .set(x + (dir > 0 ? -axis.y : 1) * side, y, z + (dir > 0 ? axis.x : 0) * side)
          .applyMatrix4(view.matrixWorldInverse)
        if (corner.z > -0.05) return clip.copy(parent)
        corner.applyMatrix4(view.projectionMatrix)
        const sx = ((corner.x + 1) * width) / 2,
          sy = ((corner.y + 1) * height) / 2
        x0 = min(x0, sx)
        y0 = min(y0, sy)
        x1 = max(x1, sx)
        y1 = max(y1, sy)
      }
    x0 = max(parent.x, Math.floor(x0) - 2)
    y0 = max(parent.y, Math.floor(y0) - 2)
    x1 = min(parent.z, Math.ceil(x1) + 2)
    y1 = min(parent.w, Math.ceil(y1) + 2)
    return x0 < x1 && y0 < y1 ? clip.set(x0, y0, x1, y1) : null
  }
  function throughDoor(view, focus, dir, mirror, depth, parent) {
    const box = aperture(view, dir, parent, mirror)
    if (!box) return false
    const eye = adjacent(view.position.x, view.position.z, dir)
    const target = adjacent(focus.x, focus.z, dir)
    portalCam.copy(view)
    portalCam.position.set(eye.x, view.position.y, eye.z)
    portalFocus.set(target.x, focus.y, target.z)
    portalCam.lookAt(portalFocus)
    return neighbor.render(portalCam, portalFocus, mirror, dir, depth + 1, box)
  }
  function render(view, focus, mirror, dir, depth, box) {
    // Include the far arch before the handoff. Only the few pixels seen
    // through both openings need a second visit to the first scene.
    incoming.value = entry.door.visible = depth < 2 || dir > 0
    outgoing.value = exit.door.visible = depth < 2 || dir < 0
    floor.visible = entry.floor.visible = exit.floor.visible = !mirror
    sculptureVisible = false
    gl.setScissorTest(depth > 0)
    if (depth > 0) {
      const pixel = gl.getPixelRatio()
      gl.setScissor(box.x / pixel, box.y / pixel, (box.z - box.x) / pixel, (box.w - box.y) / pixel)
    }
    gl.render(scene, view)
    const here = sculptureVisible
    if (depth === 2) return here
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse)
    )
    const ahead = dir >= 0 && throughDoor(view, focus, 1, mirror, depth, box)
    const behind = dir <= 0 && throughDoor(view, focus, -1, mirror, depth, box)
    return here || ahead || behind
  }
  const aim = new T.Vector3()
  function pass(view, focus, mirror) {
    gl.setScissorTest(false)
    gl.clear()
    aim.copy(focus)
    if (mirror) aim.y *= -1
    full.set(0, 0, mirror ? reflection.width : res.x, mirror ? reflection.height : res.y)
    const visible = render(view, aim, mirror, 0, 0, full)
    gl.setScissorTest(false)
    return visible
  }
  function setTurn(turn) {
    obj.rotation.y = turn
    rotation.set(cos(turn), sin(turn))
  }
  function draw(
    location,
    open,
    look,
    cut = null,
    subject = 0,
    stride = 0,
    previous = subject,
    passage = 1,
    phase = 0
  ) {
    const aspect = cam.aspect
    const pose = tour(location, aspect, cut)
    const { away, lens } = pose
    aimBias = pose.aimBias * (1 - smooth(clamp(Math.abs(look.yaw) / 0.38, 0, 1)))
    const landscapePhone = h <= 600 && w > h
    const portrait = w < 760 && h > w
    const detailIsBottom = w < 760 && !landscapePhone
    const sideWidth = landscapePhone
      ? min(390, max(min(310, w * 0.68), w * 0.42))
      : min(475, max(368, w * 0.36))
    // Move the eye itself, with a near-constant lens. The tiny vertical
    // displacement is tied to distance walked and dies out at rest.
    const eye = new T.Vector3(pose.x, mix(1.51, 1.64, away) + 0.014 * stride * sin(phase * 2), pose.z)
    const right = new T.Vector3(cos(pose.heading), 0, sin(pose.heading))
    eye.addScaledVector(right, (portrait ? 0.35 : 1) * 0.022 * stride * sin(phase))
    const yaw = pose.heading + look.yaw
    const pitch = Math.atan(mix(-0.035 / 6.65, portrait ? 0.021 : -0.032, away)) + look.pitch
    // Only selecting a work breaks from the oblique tour for a straight
    // view. Match the view that was on screen when the dialog closes.
    const wall = mix(previous === 0 ? 0 : 1, subject === 0 ? 0 : 1, passage)
    const start = angles[previous || subject],
      end = angles[subject || previous]
    const angle = start + Math.atan2(sin(end - start), cos(end - start)) * passage
    const closeEye = p3(angle, 2.86, 1.63).lerp(new T.Vector3(0, 1.51, 6.65), 1 - wall)
    const closeTarget = p3(angle, 8.76, 1.78).lerp(new T.Vector3(0, 1.475, 0), 1 - wall)
    const minWidth = mix(4.12, 4.38, wall)
    const closeSpan = detailIsBottom
      ? max(mix(9.55, 7.58, wall), minWidth / aspect)
      : max(mix(4.88, 3.96, wall), minWidth / ((w - sideWidth) / h))
    const closeLens = closeSpan / mix(6.65, 5.9, wall)
    // Curve around the plinth when crossing the center to inspect a print.
    closeEye.x += Math.sign(sin(angle)) * 8 * wall * (1 - wall)
    const { position, focus } = detailPose(eye, yaw, pitch, closeEye, closeTarget, open)
    cam.position.copy(position)
    cam.fov = (Math.atan(0.5 * mix(lens, closeLens, open)) * 360) / PI
    cam.lookAt(focus)
    cam.setViewOffset(
      w,
      h,
      detailIsBottom ? 0 : (open * sideWidth) / 2,
      h *
        ((portrait ? (h < 745 ? 0.079 : 0.055) : 0) * (1 - open) + (detailIsBottom ? 0.255 : 0) * open),
      w,
      h
    )
    cam.updateProjectionMatrix()
    // Draw the mirror from the reflected eye, then sample it through a
    // roughness filter on the stone. Only the real floor sees this pass.
    reflectedCam.copy(cam)
    reflectedCam.position.y *= -1
    reflectedCam.lookAt(focus.x, -focus.y, focus.z)
    reflectedCam.setViewOffset(w, h, cam.view.offsetX, -cam.view.offsetY, w, h)
    gl.setRenderTarget(reflection)
    const reflected = pass(reflectedCam, focus, true)
    gl.setRenderTarget(null)
    return pass(cam, focus, false) || reflected
  }
  const pick = makePicker(canvas, cam, hits)
  const anchor = new T.Vector3()
  const sculptureTop = community ? 3.74 : 3.32
  // Clear the higher corner of an angled frame. Keep the anchor still
  // on rotating sculptures by using a fixed point above the plinth.
  function artworkAnchor(i) {
    if (i === 0) {
      anchor.set(0, sculptureTop, 0).project(cam)
    } else {
      const projectCorner = x =>
        anchor.set(x, heights[i] / 2, 0).applyMatrix4(targets[i].matrixWorld).project(cam)
      const { x, y, z } = projectCorner(-widths[i] / 2)
      projectCorner(widths[i] / 2)
      if (z < 0 || z > 1) return null
      anchor.x = (anchor.x + x) / 2
      anchor.y = max(anchor.y, y)
    }
    if (anchor.z < 0 || anchor.z > 1 || Math.abs(anchor.y) > 1) return null
    return { x: ((anchor.x + 1) * w) / 2, y: ((1 - anchor.y) * h) / 2 }
  }
  // Keep the caption on the featured print as other works enter the frame.
  function nearest() {
    let first = null,
      best = Infinity
    for (let i = 0; i < targets.length; i++) {
      targets[i].getWorldPosition(anchor)
      anchor.project(cam)
      if (anchor.z > 1 || anchor.z < 0 || Math.abs(anchor.x) > 1.1 || Math.abs(anchor.y) > 1.25) continue
      const score = Math.abs(anchor.x + aimBias)
      if (score < best) {
        first = i
        best = score
      }
    }
    return first
  }
  function sculptureCrop() {
    const imageY = y => (1 - new T.Vector3(0, y, 0).project(cam).y) * res.y * 0.5
    const top = imageY(sculptureTop)
    const size = imageY(0.46) - top
    return { left: (res.x - size) / 2, top, size }
  }
  return {
    connect(view) {
      neighbor = view
    },
    render,
    setTurn,
    resize,
    draw,
    pick,
    artworkAnchor,
    nearest,
    sculptureCrop,
    get lens() {
      return 2 * Math.tan((cam.fov * PI) / 360)
    }
  }
}
