import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { sculpture } from './sculpture.js'

function shade(color) {
  const n = parseInt(color.slice(1), 16)
  return new T.ShaderMaterial({
    uniforms: {
      paint: { value: new T.Vector3(n >> 16, (n >> 8) & 255, n & 255).divideScalar(255) }
    },
    vertexShader: `
      varying vec3 N,P;
      void main(){
        N = normalize(mat3(modelMatrix)*normal);
        vec4 pt=modelMatrix*vec4(position,1.);
        P=pt.xyz;
        gl_Position=projectionMatrix*viewMatrix*pt;
      }`,
    fragmentShader: `
      varying vec3 N,P;
      uniform vec3 paint;
      void main(){
        vec3 n=normalize(N), v=normalize(cameraPosition-P);
        vec3 r=reflect(-v,n);
        float edge=pow(max(0.,1.-abs(dot(n,v))),3.);
        float key=max(dot(n,normalize(vec3(-.62,.75,.64))),0.);
        float fill=max(dot(n,normalize(vec3(.97,.34,-.63))),0.);
        float light=.64+key*.4+fill*.23+n.y*.17;
        float rim=smoothstep(.62,.94,r.y);
        float panel=pow(max(0.,dot(r,normalize(vec3(-.68,.39,.63)))),28.);
        float gleam=pow(max(0.,dot(r,normalize(vec3(.4,.8,.48)))),16.);
        vec3 col=paint*light+vec3(.18,.15,.10)*edge+gleam*.18;
        col+=vec3(.23,.21,.16)*(panel+rim*.49);
        col+=vec3(.08,.041,.017)*max(0.,-n.y);
        col*=.81+.19*smoothstep(.85,1.21,P.y);
        gl_FragColor=vec4(col,1.);
      }`
  })
}

// A suspended classroom automaton. Each limb is assembled in its own
// frame, then joined by finish so the mobile only draws once per color.
function mobile() {
  const obj = new T.Group()
  const finishes = new Map()
  const teal = '#008987',
    gold = '#ffb514',
    red = '#ec441e',
    blue = '#204ab0',
    ink = '#122338',
    cream = '#fff3d5',
    brass = '#ba843c',
    dark = '#07373e'
  const up = new T.Vector3(0, 1, 0)
  function part(frame, g, color, x = 0, y = 0, z = 0) {
    g.translate(x, y, z)
    g.applyMatrix4(frame)
    if (!finishes.has(color)) finishes.set(color, [])
    finishes.get(color).push(g.index ? g.toNonIndexed() : g)
  }
  function frame(x, y, z, tilt = 0) {
    return new T.Matrix4().makeRotationZ(tilt).setPosition(x, y, z)
  }
  function block(f, color, x, y, z, w, h, d, r) {
    part(f, new RoundedBoxGeometry(w, h, d, 4, r), color, x, y, z)
  }
  function ball(f, color, x, y, z, r) {
    part(f, new T.SphereGeometry(r, 24, 16), color, x, y, z)
  }
  function pin(f, color, r, from, to) {
    const a = new T.Vector3(...from),
      b = new T.Vector3(...to)
    const v = b.clone().sub(a)
    const g = new T.CylinderGeometry(r, r, v.length(), 24)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, v.normalize()))
    const p = a.lerp(b, 0.5)
    part(f, g, color, p.x, p.y, p.z)
  }
  const body = frame(0, 0, 0)
  pin(body, brass, 0.009, [0, 3.2, 0], [0, 6.31, 0])
  pin(body, ink, 0.035, [0, 3.14, 0], [0, 3.5, 0])
  ball(body, red, 0, 3.515, 0, 0.117)
  pin(body, brass, 0.121, [0, 3.13, 0], [0, 3.315, 0])
  pin(body, ink, 0.206, [0, 2.095, 0], [0, 2.49, 0])
  pin(body, brass, 0.22, [0, 2.238, 0], [0, 2.295, 0])

  // The soft corner radius and enamel rim also read in silhouette.
  const head = frame(0, 2.789, 0, 0.066)
  block(head, teal, 0, 0, 0, 1.54, 0.973, 0.86, 0.234)
  block(head, dark, 0, -0.004, 0.315, 1.35, 0.795, 0.29, 0.145)
  block(head, cream, 0, -0.006, 0.348, 1.298, 0.733, 0.264, 0.132)
  for (const side of [-1, 1]) {
    const x = 0.286 * side
    block(head, ink, x, 0.028, 0.479, 0.107, 0.219, 0.068, 0.036)
    ball(head, cream, x - 0.012, 0.083, 0.515, 0.015)
    block(head, '#fa9163', x * 1.32, -0.099, 0.481, 0.113, 0.045, 0.016, 0.008)
    pin(head, dark, 0.221, [0.712 * side, 0, 0], [0.805 * side, 0, 0])
    pin(head, gold, 0.185, [0.806 * side, 0, 0], [0.879 * side, 0, 0])
    pin(head, brass, 0.082, [0.879 * side, 0, 0], [0.896 * side, 0, 0])
  }
  const smile = new T.QuadraticBezierCurve3(
    new T.Vector3(-0.116, -0.083, 0.483),
    new T.Vector3(0, -0.233, 0.483),
    new T.Vector3(0.116, -0.083, 0.483)
  )
  part(head, new T.TubeGeometry(smile, 20, 0.018, 10, false), ink)
  for (const x of [-0.116, 0.116]) ball(head, ink, x, -0.083, 0.483, 0.018)
  for (let i = -3; i <= 3; i++)
    block(head, dark, i * 0.108, 0, -0.43, 0.046, 0.28 - 0.013 * i * i, 0.022, 0.01)

  // Chest badge, back service panel and articulated joints.
  block(body, gold, 0, 1.854, 0, 1.047, 0.765, 0.718, 0.149)
  block(body, ink, 0, 1.86, 0.333, 0.832, 0.532, 0.117, 0.058)
  block(body, teal, 0, 1.85, -0.353, 0.624, 0.407, 0.06, 0.03)
  for (let j = -1; j <= 1; j++)
    block(body, dark, 0, 1.85 + 0.077 * j, -0.385, 0.425, 0.032, 0.022, 0.009)
  for (const side of [-1, 1]) {
    for (const dy of [-0.09, 0.09]) {
      pin(body, cream, 0.026, [side * 0.162, 1.863 + dy, 0.401], [side * 0.29, 1.863, 0.401])
    }
    pin(body, dark, 0.143, [side * 0.454, 2, 0], [side * 0.618, 2, 0])
  }
  pin(body, gold, 0.026, [-0.055, 1.723, 0.401], [0.055, 2.003, 0.401])
  for (const side of [-1, 1]) {
    const x = side * 0.265
    const leg = frame(x, 1.51, 0, 0.095 * side)
    pin(leg, ink, 0.151, [0, 0, 0], [0, -0.443, 0])
    pin(leg, blue, 0.193, [0, -0.13, 0], [0, -0.365, 0])
    pin(leg, cream, 0.197, [0, -0.265, 0], [0, -0.313, 0])
    block(leg, teal, 0, -0.47, 0.056, 0.474, 0.25, 0.625, 0.087)
    block(leg, dark, 0, -0.577, 0.056, 0.482, 0.094, 0.631, 0.045)
  }
  // One open gripper is raised in greeting. The other hangs by its side.
  for (const side of [-1, 1]) {
    const raised = side < 0
    const elbow = raised ? [-0.941, 1.81, 0.064] : [0.808, 1.716, 0]
    pin(body, blue, 0.109, [side * 0.569, 2, 0], elbow)
    ball(body, ink, ...elbow, 0.148)
    pin(body, brass, 0.075, elbow, [elbow[0], elbow[1], elbow[2] + 0.15])
    const hand = frame(...elbow, raised ? 0.35 : -2.96)
    pin(hand, ink, 0.087, [0, 0.072, 0], [0, 0.597, 0])
    pin(hand, teal, 0.15, [0, 0.152, 0], [0, 0.439, 0])
    pin(hand, cream, 0.151, [0, 0.37, 0], [0, 0.433, 0])
    const claw = new T.TorusGeometry(0.171, 0.073, 16, 48, 1.48 * Math.PI)
    claw.rotateZ(0.76 * Math.PI)
    part(hand, claw, red, 0, 0.719, 0)
    for (const s of [-1, 1]) ball(hand, red, s * 0.125, 0.836, 0, 0.073)
  }
  for (const [color, geos] of finishes) {
    obj.add(new T.Mesh(mergeGeometries(geos), shade(color)))
  }
  return { obj, contact: new T.Vector2() }
}
export const centerpiece = slug => (slug === 'community' ? mobile() : sculpture())
