import {
  AmbientLight,
  DirectionalLight,
  DoubleSide,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from './harvest-engine.js'
import { createIngredients } from './harvest-ingredients'

export type Motion = {
  index: number
  direction: number
  drag: number
  x: number
  y: number
  paused: boolean
  still: boolean
  landing: number
}

const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n))
const ease = (v: number) => v * v * (3 - 2 * v)
const tau = Math.PI * 2

// UVs follow the actual printed pouch. The bag gets thicker below the zip and
// flattens again at the sealed perimeter. Preserve the photographed crimping.
function pouchSurface(aspect: number, index: number) {
  const mesh = new PlaneGeometry(1, 1, 76, 86)
  const pos = mesh.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const v = 0.5 - y
    const edge = [0.423, 0.446, 0.449][index] - 0.041 * Math.sin(v * 1.6)
    const u = clamp(x / edge, -1, 1)
    const shoulders = ease(clamp((v - 0.095) / 0.24))
    const gusset = ease(clamp((1 - v - 0.008) / 0.105))
    const fullness = Math.pow(Math.max(0, 1 - u * u), 0.59)
    const fold = Math.sin(9 * v + u * 14) * 0.002 + Math.cos(u * 22 + v * 11) * 0.0015
    const seal = Math.exp(-Math.pow((v - 0.116) * 100, 2)) * 0.005
    const z = (0.014 + 0.125 * shoulders) * gusset * fullness + seal + fold * (0.32 + Math.abs(u))
    pos.setXYZ(i, x * aspect, y, z)
  }
  mesh.computeVertexNormals()
  return mesh
}

const foilVertex = `
varying vec2 texCoord;
varying vec3 surface;
varying vec3 eye;
void main(){
  texCoord = uv;
  vec4 p = modelViewMatrix * vec4(position,1.);
  surface = normalMatrix * normal;
  eye = -p.xyz;
  gl_Position = projectionMatrix * p;
}`

const foilFragment = `
uniform sampler2D art;
uniform float opacity;
varying vec2 texCoord;
varying vec3 surface;
varying vec3 eye;
void main(){
  vec4 texel = texture2D(art,texCoord);
  if(texel.a < .18) discard;
  vec3 n = normalize(surface);
  vec3 v = normalize(eye);
  vec3 l = normalize(vec3(-.48,.65,1.));
  float spec = pow(max(0.,dot(n,normalize(l+v))),30.);
  float rim = pow(1.-abs(dot(v,n)),2.);
  float foil = 1. - smoothstep(.025,.16,max(texel.r,texel.g)-min(texel.g,texel.b));
  float silk = .88 + .15*max(0.,dot(n,l));
  vec3 rgb = texel.rgb * silk + (.016+.135*foil)*spec + .15*rim;
  gl_FragColor = vec4(rgb,texel.a*opacity);
  #include <colorspace_fragment>
}`

function cloud(count: number) {
  let seed = 412
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  return Array.from({ length: count }, (_, i) => ({
    angle: i * 2.3999632,
    phase: random() * tau,
    radius: 0.58 + 0.52 * random(),
    distance: random(),
    spin: (0.3 + random()) * (random() > 0.5 ? 1 : -1),
    hue: random(),
    size: 0.68 + random() * 0.68,
    speed: 0.64 + random() * 0.64,
    offset: (random() - 0.5) * 0.55,
  }))
}

export function createHarvestScene(
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
  source: HTMLDivElement,
  motion: Motion,
  gl: WebGL2RenderingContext,
) {
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  renderer.setClearColor(0, 0)
  const scene = new Scene()
  const camera = new PerspectiveCamera(25, 1, 0.1, 6000)
  const key = new DirectionalLight(0xfff1db, 2.65)
  key.position.set(-4, 7, 5)
  const rim = new DirectionalLight(0xffd6a1, 2.2)
  rim.position.set(3, 3, -4)
  scene.add(key, rim, new AmbientLight(0xfff5ee, 1.08))

  const pouches = images.map((img, index) => {
    const art = new Texture(img)
    art.colorSpace = SRGBColorSpace
    art.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    art.needsUpdate = true
    const material = new ShaderMaterial({
      vertexShader: foilVertex,
      fragmentShader: foilFragment,
      uniforms: { art: { value: art }, opacity: { value: 1 } },
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
    })
    const mesh = new Mesh(pouchSurface(img.naturalWidth / img.naturalHeight, index), material)
    scene.add(mesh)
    return mesh
  })
  const seeds = cloud(74)
  const ingredients = createIngredients(scene, seeds.length)
  let width = 0,
    height = 0,
    size = 0,
    count = 0
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    size = source.clientHeight
    if (!width || !height) return
    renderer.setPixelRatio(
      Math.min(
        Math.max(1.25, window.devicePixelRatio),
        width < 700 ? 2 : 1.5,
        Math.sqrt(2400000 / (width * height)),
      ),
    )
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.position.z = height / (2 * Math.tan((camera.fov * Math.PI) / 360))
    camera.far = camera.position.z + height * 3
    camera.updateProjectionMatrix()
    count = width < 650 ? 49 : seeds.length
  }

  let current = motion.index,
    old = current,
    shift = 1,
    elapsed = 0,
    turn = 0,
    dx = 0,
    dy = 0,
    drag = 0
  let lastTime = 0,
    frame = 0,
    visible = true,
    disposed = false
  const schedule = () => {
    if (!frame && visible && !disposed && !document.hidden) frame = requestAnimationFrame(render)
  }
  function render(now: number) {
    frame = 0
    const dt = Math.min(0.045, Math.max(0.001, (now - lastTime) / 1000))
    lastTime = now
    if (width <= 0 || height <= 0) return
    if (current !== motion.index) {
      old = current
      current = motion.index
      shift = 0
    }
    const fixed = motion.still || motion.paused
    if (!fixed) elapsed += dt
    shift = fixed ? 1 : Math.min(1, shift + dt / 1.04)
    const blend = ease(shift)
    const burst = Math.sin(blend * Math.PI)
    const follow = fixed ? 1 : 1 - Math.exp(-dt * 8.5)
    dx += ((fixed ? 0 : motion.x) - dx) * follow
    dy += ((fixed ? 0 : motion.y) - dy) * follow
    drag += ((motion.still ? 0 : motion.drag) - drag) * Math.min(1, dt * 19)
    const intro = fixed ? 0 : Math.pow(1 - clamp(elapsed / 1.45), 3)
    const stop = 1 - ease(clamp(motion.landing * 5))
    const sway = motion.still ? 0 : stop
    const d = motion.direction
    const pitch = 0.085 * Math.cos(elapsed * 1.25) * sway - dy * 0.14
    const yaw = 0.31 * Math.sin(elapsed * 1.12 + 0.85) * sway + dx * 0.37 + drag * 0.81 - intro * 0.98
    const roll = 0.11 * Math.sin(elapsed * 1.34 + 0.4) * sway + dx * 0.075 + drag * 0.15
    const rise = (Math.sin(elapsed * 1.78) * 0.034 * sway - intro * 0.26) * size
    // Pass the two three-dimensional packs on separate tracks. Their labels never morph.
    pouches.forEach((p, i) => {
      const outgoing = i === old && old !== current && shift < 1
      p.visible = (i === current || outgoing) && motion.landing < 0.19
      if (!p.visible) return
      const travel = outgoing ? -blend : 1 - blend
      p.position.set(
        (travel * d * 0.97 + drag * 0.2 + dx * 0.023) * size,
        rise + burst * size * 0.085,
        -Math.abs(travel) * size * 0.56,
      )
      p.rotation.set(pitch, yaw - travel * d * 1.29, roll - travel * d * 0.36, 'YXZ')
      p.scale.setScalar(size * (0.969 - 0.21 * Math.abs(travel) - intro * 0.28))
      p.material.uniforms.opacity.value =
        (1 - ease(clamp((Math.abs(travel) - 0.16) / 0.53))) * (1 - ease(clamp(motion.landing / 0.19)))
    })

    // Orbital motion speeds up continuously while dragging, and flares out when changing grain.
    if (!fixed) turn += dt * (0.24 + Math.abs(drag) * 1.05) * sway
    const radiusX = Math.min(width * 0.45, size * 1.48)
    const radiusY = Math.min(height * 0.429, size * 0.68)
    ingredients.begin()
    // Fade through a scatter of food shapes instead of morphing grain into pasta.
    const outScale = 1 - ease(clamp((blend - 0.05) / 0.56))
    const inScale = ease(clamp((blend - 0.39) / 0.56))
    for (let i = 0; i < count; i++) {
      const s = seeds[i]
      const clock = elapsed * s.speed
      const a = s.angle + turn * s.speed + drag * 0.84 + Math.sin(clock * 0.65 + s.phase) * 0.14
      const angle = a + d * burst * (0.48 + s.distance * 0.46) + intro * 1.2
      const zoom = 1 + burst * (0.38 + s.hue * 0.34) + drag * 0.08 + intro * 0.5
      const z = Math.sin(s.phase + clock * 0.62 + angle * 0.85)
      let x = Math.cos(angle) * radiusX * s.radius * zoom
      let y =
        (Math.sin(angle) * s.radius * 0.76 + Math.sin(clock + s.angle) * 0.12 + s.offset) * radiusY * zoom
      const depth = z * size * 0.58
      x += z * dx * size * 0.12
      y += z * dy * size * 0.09
      // Let only occasional foreground kernels brush the outside of the printed panel.
      const edgeX = size * 0.437
      const edgeY = size * 0.565
      const distance = Math.hypot(x / edgeX, y / edgeY)
      if (distance < 1 && distance > 0.0001) {
        const push = 1 + (1 / distance - 1) * ease(clamp((z + 0.09) * 3.3))
        x *= push
        y *= push
      }
      // Respect the lower copy and upper toolbar in projected screen space.
      const perspective = camera.position.z / (camera.position.z - depth)
      const spread = (Math.abs(x) * perspective) / width
      const side = ease(clamp((spread - 0.16) / 0.09))
      const lower = height * (0.415 - side * (width > 700 ? 0.36 : 0))
      const upper = height * (0.48 - side * (width > 700 ? 0.13 : 0))
      const lowFade = ease(clamp((y * perspective + lower) / (size * 0.16)))
      const topFade = ease(clamp((upper - y * perspective) / (size * 0.14)))
      const taper = (1 - ease(clamp((spread - 0.41) / 0.1))) * lowFade * topFade
      const near = 0.68 + 0.44 * (1 + z)
      const r = Math.max(0.001, clamp(size * 0.033, 6, 20) * s.size * near * taper)
      const spin = s.phase * 3 + clock * s.spin
      const rotation = angle * 1.4 + clock * s.spin * 0.72 + drag * 2.8
      if (old !== current && outScale > 0)
        ingredients.put(old, i, outScale, x, y, depth, r, spin, rotation, s.hue)
      ingredients.put(current, i, inScale, x, y, depth, r, spin, rotation, s.hue)
    }
    ingredients.finish()
    renderer.render(scene, camera)
    if (!fixed || shift < 1 || Math.abs(drag - motion.drag) > 0.003) schedule()
  }

  const observer = new ResizeObserver(() => {
    resize()
    schedule()
  })
  observer.observe(canvas)
  observer.observe(source)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) {
      lastTime = performance.now()
      schedule()
    }
  })
  visibility.observe(canvas)
  document.addEventListener('visibilitychange', schedule)
  resize()
  render(performance.now())
  return {
    schedule,
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      pouches.forEach((p) => {
        p.material.uniforms.art.value.dispose()
        p.geometry.dispose()
        p.material.dispose()
      })
      ingredients.dispose()
      renderer.dispose()
    },
  }
}
