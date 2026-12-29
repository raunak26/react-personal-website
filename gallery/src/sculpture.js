import * as T from 'three'

// One slow revolution per configured period. Keep the motor separate from
// hand rotation so releasing a drag never snaps back to an old angle.
export class SculptureTurn {
  constructor(period = 24000) {
    this.period = period
  }
  phase = 0
  last = null

  tick(time, running) {
    if (running && this.last !== null) {
      this.phase = (this.phase + (time - this.last) / this.period) % 1
    }
    this.last = running ? time : null
    return this.phase * 2 * Math.PI
  }
}

// Parametric trefoil with a slowly twisting cross section. Occlusion is
// computed once against other sections of the curve, in object space.
export function sculpture() {
  const { sin, cos, PI, max, min, pow } = Math
  const tau = PI * 2
  const axis = new T.Vector3(0, 0, 1)
  function point(a) {
    return new T.Vector3(
      0.405 * (sin(a) + 2 * sin(2 * a)),
      0.405 * (cos(a) - 2 * cos(2 * a)),
      -0.48 * sin(3 * a)
    ).applyAxisAngle(axis, 0.39)
  }
  const ribs = 196,
    profile = [
      [-0.5, 0.875, 0.32],
      [-0.43, 0.9, 0.59],
      [-0.32, 0.988, 0.88],
      [-0.22, 1, 1],
      [0.21, 1, 1],
      [0.32, 0.988, 0.91],
      [0.43, 0.9, 0.63]
    ]
  const steps = ribs * profile.length,
    W = 48
  const samples = Array.from({ length: 72 }, (_, i) => point((i * tau) / 72))
  const verts = [],
    idx = [],
    shade = []
  const d = new T.Vector3()
  for (let i = 0; i <= steps; i++) {
    const [da, scale, ao] = profile[i % profile.length]
    const a = ((Math.floor(i / profile.length) + da) * tau) / ribs,
      center = point(a)
    const z = point(a + 0.0001)
      .sub(point(a - 0.0001))
      .normalize()
    const x = new T.Vector3().crossVectors(axis, z).normalize()
    x.applyAxisAngle(z, 0.68 * sin(3 * a + 0.5) + 0.47)
    const y = new T.Vector3().crossVectors(z, x)
    const width = 0.39 + 0.026 * sin(3 * a + 1.78),
      height = 0.29 + 0.026 * cos(3 * a)
    for (let j = 0; j < W; j++) {
      const v = (j / W) * tau
      const p = center
        .clone()
        .addScaledVector(x, scale * cos(v) * width)
        .addScaledVector(y, scale * sin(v) * height)
      verts.push(...p.toArray())
      const n = p
        .clone()
        .sub(center)
        .normalize()
      let ambient = 0
      for (const q of samples) {
        d.copy(q).sub(p)
        const dist = d.length()
        ambient += max(0, n.dot(d) / dist) * max(1 - dist / 1.12, 0) ** 2
      }
      shade.push(ao * max(0.18, 1 - ambient * 0.39))
      if (i < steps) {
        const l = i * W + j,
          r = i * W + ((j + 1) % W)
        idx.push(l, r, l + W, r, r + W, l + W)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('shade', new T.Float32BufferAttribute(shade, 1))
  g.setIndex(idx)
  g.computeBoundingBox()
  const bbox = g.boundingBox,
    s = 2.41 / (bbox.max.y - bbox.min.y)
  g.translate(-(bbox.min.x + bbox.max.x) * 0.5, -bbox.min.y, 0)
  g.scale(s, s, s)
  g.computeVertexNormals()
  const mat = new T.ShaderMaterial({
    vertexShader: `
      varying vec3 N, P;
      varying float occ;
      attribute float shade;
      void main(){
        occ=shade;
        N=normalize(mat3(modelMatrix)*normal);
        P=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader: `
      varying vec3 N,P;
      varying float occ;
      void main(){
        vec3 n=normalize(N),v=normalize(cameraPosition-P),r=reflect(-v,n);
        float top=max(n.y,0.);
        float key=max(dot(n,normalize(vec3(-.46,.75,.65))),0.);
        float fill=max(dot(n,normalize(vec3(.77,.32,-.5))),0.);
        float fres=pow(1.-abs(dot(n,v)),3.);
        float light=.43+.40*key+.35*top+.22*fill;
        vec3 blue=vec3(.037,.20,1.)*light;
        blue+=vec3(.0,.06,.14)*max(0.,-n.y);
        blue+=vec3(.20,.31,.39)*smoothstep(.72,1.,r.y);
        blue+=vec3(.12,.18,.40)*pow(max(0.,dot(r,normalize(vec3(-.88,.25,-.43)))),11.);
        blue+=vec3(.7,.80,1.)*pow(max(0.,dot(r,normalize(vec3(-.60,.78,.6)))),40.);
        blue+=vec3(.32,.48,.65)*pow(max(0.,dot(r,normalize(vec3(.54,.5,.54)))),37.);
        blue+=vec3(.23,.35,.51)*fres;
        float contact=smoothstep(.638,.74,P.y);
        blue*=pow(vec3(occ),vec3(.75,.83,.64))*(.54+.46*contact);
        gl_FragColor=vec4(blue,1.);
      }`
  })
  const obj = new T.Mesh(g, mat)
  obj.position.y = 0.64
  // Use actual low points of the sculpture to position plinth shadows.
  const pts = []
  const attr = g.attributes.position
  for (let i = 0; i < attr.count; i += W) {
    for (let j = 0; j < W; j += 4) {
      if (attr.getY(i + j) < 0.25) pts.push(new T.Vector2(attr.getX(i + j), attr.getZ(i + j)))
    }
  }
  const contact = pts.reduce((a, p) => a.add(p), new T.Vector2()).multiplyScalar(1 / max(1, pts.length))
  return { obj, contact }
}
