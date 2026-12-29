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

// Sweep a single polished band around six lobes. The depth oscillation
// separates each overpass from its return through the heart of the bloom.
const { PI, sin, cos } = Math
const tau = 2 * PI
export function bloomPoint(t) {
  const petal = 6 * t
  const angle = t + PI / 2 + 0.27 * (cos(petal) - 1)
  const radius = 0.655 + 0.305 * cos(petal)
  const sweep = -0.47 * sin(petal)
  return new T.Vector3(
    radius * cos(angle) - sweep * sin(angle),
    radius * sin(angle) + sweep * cos(angle),
    0.4 * sin(petal) - 0.08 * sin(2 * petal) + 0.075 * cos(3 * t)
  )
}

function chrome() {
  return new T.ShaderMaterial({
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
      // Reflections of the skylight, track, warm floor and vertical light panels.
      float band(float x,float width,float blur) {
        return 1.-smoothstep(width,width+blur,abs(x));
      }
      vec3 studio(vec3 r) {
        vec3 c=mix(vec3(.83,.79,.73),vec3(.045,.051,.064),smoothstep(-.82,-.06,r.y));
        c+=vec3(.42,.44,.48)*band(r.y+.48,.085,.16);
        c+=vec3(.22,.26,.32)*smoothstep(.01,.34,r.y);
        vec2 ceiling=P.xz+r.xz*max(0.,6.-P.y)/max(.01,r.y);
        float dist=r.y>0.?length(ceiling):100.;
        c=mix(c,vec3(.68,.74,.82),1.-smoothstep(5.8,10.,dist));
        c*=1.-.65*band(dist-6.6,.09,.34);
        c=mix(c,vec3(1.05,1.07,1.09),1.-smoothstep(5.1,5.9,dist));
        float side=dot(r.xz,vec2(.83,.558));
        c+=vec3(.91,.92,.96)*band(side+.13,.13,.07)*band(r.y-.24,.34,.12);
        c+=vec3(.57,.62,.73)*band(side-.75,.055,.14)*band(r.y-.11,.19,.28);
        c+=vec3(.32,.28,.24)*band(r.y-.045,.016,.019);
        c+=vec3(.85,.66,.51)*band(side+.9,.034,.04)*band(r.y-.35,.13,.045);
        return c;
      }
      void main(){
        vec3 n=normalize(N),v=normalize(cameraPosition-P),r=reflect(-v,n);
        vec3 metal=studio(r);
        float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
        metal*=vec3(.94,.97,1.)*(.93+.07*rim);
        metal+=vec3(.19,.22,.26)*rim;
        metal*=occ*(.32+.68*smoothstep(.638,.77,P.y));
        gl_FragColor=vec4(metal,1.);
      }`
  })
}

export function sculpture() {
  const steps = 960,
    sides = 48
  const samples = Array.from({ length: 120 }, (_, i) => bloomPoint((i * tau) / 120))
  const positions = [],
    indices = [],
    shade = []
  const axis = new T.Vector3(0, 0, 1)
  const d = new T.Vector3()
  for (let i = 0; i < steps; i++) {
    const a = (i * tau) / steps
    const center = bloomPoint(a)
    const tangent = bloomPoint(a + 0.0001)
      .sub(bloomPoint(a - 0.0001))
      .normalize()
    const x = new T.Vector3().crossVectors(axis, tangent).normalize()
    x.applyAxisAngle(tangent, 0.32 * cos(6 * a))
    const y = new T.Vector3().crossVectors(tangent, x)
    for (let j = 0; j < sides; j++) {
      const angle = (j / sides) * tau
      const scale = 1 - 0.044 * cos(4 * angle)
      const n = new T.Vector3().addScaledVector(x, cos(angle)).addScaledVector(y, sin(angle))
      const p = center
        .clone()
        .addScaledVector(x, scale * cos(angle) * 0.118)
        .addScaledVector(y, scale * sin(angle) * 0.105)
      positions.push(p.x, p.y, p.z)
      // Bake self-shadowing once so the metal stays legible where strands cross.
      let occlusion = 0
      for (const q of samples) {
        d.copy(q).sub(p)
        const dist = d.length()
        occlusion += Math.max(0, n.dot(d) / dist) * Math.max(1 - dist / 0.65, 0) ** 2
      }
      shade.push(1 / (1 + occlusion * 0.77))
      const l = i * sides + j,
        r = i * sides + ((j + 1) % sides)
      const next = ((i + 1) % steps) * sides
      indices.push(l, r, next + j, r, next + ((j + 1) % sides), next + j)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('shade', new T.Float32BufferAttribute(shade, 1))
  g.setIndex(indices)
  g.computeBoundingBox()
  const box = g.boundingBox
  const s = 2.5 / (box.max.y - box.min.y)
  g.translate(0, -box.min.y, 0)
  g.scale(s, s, s)
  g.computeVertexNormals()
  const obj = new T.Mesh(g, chrome())
  obj.position.y = 0.64
  const contact = new T.Vector2()
  const pos = g.attributes.position
  let count = 0
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) < 0.085) {
      contact.x += pos.getX(i)
      contact.y += pos.getZ(i)
      count++
    }
  }
  return { obj, contact: contact.divideScalar(count) }
}
