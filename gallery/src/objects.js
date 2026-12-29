import * as T from 'three'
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
        float edge=pow(1.-abs(dot(n,v)),3.);
        float key=max(dot(n,normalize(vec3(-.62,.75,.64))),0.);
        float fill=max(dot(n,normalize(vec3(.97,.34,-.63))),0.);
        float light=.59+key*.49+fill*.28+n.y*.12;
        float gleam=pow(max(0.,dot(r,normalize(vec3(.4,.8,.48)))),16.);
        vec3 col=paint*light+vec3(.18,.15,.10)*edge+gleam*.23;
        gl_FragColor=vec4(col,1.);
      }`
  })
}

function attach(group, geo, material, x, y, z) {
  const object = new T.Mesh(geo, material)
  object.position.set(x, y, z)
  group.add(object)
  return object
}

function mobile() {
  const obj = new T.Group()
  const black = shade('#211912')
  function rod(group, x1, y1, z1, x2, y2, z2, width = 0.013) {
    const a = new T.Vector3(x1, y1, z1),
      b = new T.Vector3(x2, y2, z2)
    const axis = b.clone().sub(a)
    const bar = attach(group, new T.CylinderGeometry(width, width, axis.length(), 12), black, 0, 0, 0)
    bar.position.lerpVectors(a, b, 0.5)
    bar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
  }
  function arm(group, x, y, z, angle, span, slope) {
    const pivot = new T.Group()
    pivot.position.set(x, y, z)
    pivot.rotation.y = angle
    group.add(pivot)
    const pts = []
    for (let i = 0; i <= 20; i++) {
      const t = i / 10 - 1
      pts.push(new T.Vector3(t * span, 0.08 * (1 - t * t) + slope * t, 0))
    }
    attach(pivot, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 32, 0.016, 10, false), black, 0, 0, 0)
    return pivot
  }
  function petal(group, x, y, end, w, h, rot, color) {
    rod(group, x, y, 0, x, end, 0, 0.011)
    const leaf = attach(group, new T.SphereGeometry(1, 52, 28), shade(color), x, end, 0)
    leaf.scale.set(w, h, 0.078)
    leaf.rotation.set(-0.17, 0.16, rot)
  }
  rod(obj, 0, 6.31, 0, 0, 3.37, 0, 0.012)
  const upper = arm(obj, 0, 3.29, 0, 0.12, 0.91, 0.15)
  petal(upper, -0.91, -0.15, -0.58, 0.6, 0.33, 0.43, '#ed3818')
  rod(upper, 0.91, 0.15, 0, 0.91, -0.4, 0)
  const right = arm(upper, 0.91, -0.48, 0, 1.06, 0.62, -0.08)
  petal(right, 0.62, -0.08, -0.54, 0.44, 0.28, -0.3, '#ffae05')
  petal(right, -0.62, 0.08, -0.88, 0.31, 0.5, -0.4, '#0b7866')
  rod(upper, -0.17, 0.078, 0, -0.17, -1.03, 0)
  const lower = arm(upper, -0.17, -1.11, 0, -0.84, 0.73, -0.16)
  petal(lower, -0.73, 0.16, -0.47, 0.51, 0.29, -0.4, '#22201d')
  petal(lower, 0.73, -0.16, -0.81, 0.63, 0.35, 0.35, '#1847c8')
  rod(lower, -0.12, 0.104, 0, -0.12, -1.07, 0, 0.012)
  attach(lower, new T.SphereGeometry(0.155, 40, 24), shade('#f45514'), -0.12, -1.07, 0)
  return { obj, contact: new T.Vector2(0, 0) }
}
export const centerpiece = slug => (slug === 'community' ? mobile() : sculpture())
