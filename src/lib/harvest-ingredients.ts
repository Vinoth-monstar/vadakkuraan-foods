import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Float32BufferAttribute,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import type { Scene } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import { shapeAt, type Ingredient } from './ingredient-mix'

type Point = [number, number, number]
type Paint = (u: number, v: number) => Color
const tau = Math.PI * 2

// Bake colour variation and small details into the mesh once. Every copy in the
// scene shares the same geometry and material, including multi-part ingredients.
function paint(mesh: BufferGeometry, color: string | Paint) {
  const uv = mesh.getAttribute('uv')
  const rgb = new Float32Array(uv.count * 3)
  const solid = typeof color === 'string' ? new Color(color) : null
  for (let i = 0; i < uv.count; i++) {
    const c = typeof color === 'function' ? color(uv.getX(i), uv.getY(i)) : solid!
    c.toArray(rgb, i * 3)
  }
  mesh.setAttribute('color', new Float32BufferAttribute(rgb, 3))
  return mesh
}

function assemble(parts: BufferGeometry[]) {
  const model = mergeGeometries(parts)
  parts.forEach((part) => part.dispose())
  return model
}

function strand(points: Point[], radius: number, color: string, steps = 22) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
  return paint(new TubeGeometry(curve, steps, radius, 7, false), color)
}

// Fine, almost cylindrical grains with a blunt germ end. Keep their silhouette
// long even as they roll, so the bran reads as red rice instead of a brown oval.
function rice(red: boolean) {
  const g = new SphereGeometry(1, 22, 18)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const end = Math.sign(y) * (1 - Math.pow(1 - Math.abs(y), 1.35))
    const width = (red ? 0.213 : 0.18) * (1 - 0.085 * y)
    pos.setXYZ(i, x * width + 0.028 * y * y, end * 0.83, z * width * 0.82)
  }
  g.computeVertexNormals()
  return paint(g, (u, v) => {
    const seam = Math.pow(Math.max(0, Math.cos(u * tau * 2 + 0.24 * v)), 14)
    const ridge = 0.05 * Math.sin(u * tau * 7 + 0.45 * v) + 0.035 * Math.sin(u * tau * 11 + 1.2 * v)
    const grain = new Color(red ? '#db623f' : '#fff7da').multiplyScalar(0.99 - 0.28 * seam + ridge)
    if (red) grain.lerp(new Color('#ffe0a5'), Math.max(0, (0.19 - v) / 0.19) * 0.95)
    return grain
  })
}

function noodles() {
  // Three separate red-rice strands, each with its own curvature and depth.
  return assemble(
    ['#f85139', '#ff8551', '#f44127'].map((color, i) => {
      const points: Point[] = []
      for (let j = 0; j <= 14; j++) {
        const t = j / 14
        const a = (t * 1.38 + i * 0.043) * tau
        points.push([
          (0.45 + 0.07 * i) * Math.sin(a) + (i - 1) * 0.26,
          (t - 0.5) * (4.6 - i * 0.18) + 0.1 * i,
          0.34 * Math.cos(a) + 0.15 * i,
        ])
      }
      return strand(points, 0.088, color, 45)
    }),
  )
}

function semiya() {
  // Thin, broken vermicelli with a small bow, like the fine strands on the pack.
  return assemble(
    Array.from({ length: 5 }, (_, i) => {
      const x = (i - 2) * 0.119
      const z = 0.083 * Math.sin(i * 4)
      return strand(
        [
          [x * 1.5, -1.45 + 0.24 * Math.sin(i * 8), z],
          [x - 0.14, 0, z + 0.05],
          [x * 1.18 + 0.08, 1.48 + 0.18 * Math.cos(i * 3), z - 0.18],
        ],
        0.042,
        i % 2 ? '#ffda77' : '#ffedac',
        10,
      )
    }),
  )
}

function milletGrain(r: number, color: string, detail = false) {
  const g = new SphereGeometry(1, detail ? 14 : 6, detail ? 10 : 4)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    pos.setXYZ(i, pos.getX(i) * r * (1 + 0.18 * y), y * r * 1.12, pos.getZ(i) * r * 0.86)
  }
  g.computeVertexNormals()
  return paint(g, (_, v) => new Color(color).multiplyScalar(0.68 + 0.38 * v))
}

function millet() {
  return assemble([
    milletGrain(0.29, '#e4c382', true),
    milletGrain(0.2, '#fff1b8', true).translate(0.49, 0.55, -0.29),
    milletGrain(0.16, '#d1ab5e', true).translate(-0.6, -0.28, 0.11),
  ])
}

function milletEar() {
  const parts: BufferGeometry[] = [
    strand(
      [
        [-0.42, -2.33, 0],
        [-0.12, -1, 0],
        [0, 0.35, 0],
        [0.2, 2.05, 0],
      ],
      0.046,
      '#d6ba5e',
      13,
    ),
  ]
  // Spiral rows of closely spaced seeds make up the compact kambu seed head.
  for (let i = 0; i < 164; i++) {
    const t = i / 163,
      a = i * 2.399963
    const radius = 0.273 * Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.37) * (1.16 - 0.36 * t)
    const g = milletGrain(
      0.118 + 0.017 * Math.sin(9 * i),
      ['#e6b651', '#ffdc80', '#ca8c2d', '#f6cd66'][i % 4],
    )
    g.translate(radius * Math.cos(a) + 0.24 * t * t, -0.92 + t * 3.04, radius * Math.sin(a))
    parts.push(g)
  }
  return assemble(parts)
}

// A compound moringa sprig with paired, rounded leaflets, a terminal leaf,
// a midrib and a gentle fold along each blade.
function moringa() {
  const parts: BufferGeometry[] = [
    strand(
      [
        [-0.1, -1.74, 0],
        [0, -0.7, 0],
        [0.07, 0.3, 0.02],
        [0.02, 1.12, 0.08],
      ],
      0.028,
      '#aec84a',
      12,
    ),
  ]
  function leaflet(side: number, x: number, y: number, length: number, angle: number) {
    const g = new PlaneGeometry(1, 1, 12, 18)
    const pos = g.attributes.position,
      uv = g.attributes.uv
    for (let j = 0; j < pos.count; j++) {
      const t = uv.getY(j),
        u = uv.getX(j) * 2 - 1
      const width = 0.36 * Math.pow(Math.max(0.00001, Math.sin(t * Math.PI)), 0.57) * (0.75 + t * 0.42)
      pos.setXYZ(
        j,
        u * width * length,
        t * length,
        length * (0.104 * Math.sin(t * 3.8) - 0.13 * Math.abs(u) * width + 0.036 * side * t),
      )
    }
    g.computeVertexNormals()
    paint(g, (u, v) => {
      const vein = Math.abs(u - 0.5) < 0.035
      const color = new Color(vein ? '#a6cd51' : side === 1 ? '#65a82b' : '#458d26')
      return color.multiplyScalar(0.66 + 0.39 * v + 0.23 * Math.sin(u * Math.PI))
    })
    g.rotateZ(angle).translate(x, y, 0)
    parts.push(g)
  }
  for (let row = 0; row < 3; row++) {
    for (const sign of [-1, 1]) {
      const x = row === 0 ? -0.03 : 0.05
      const y = -1.04 + 0.652 * row
      const length = 1.1 - 0.065 * row
      parts.push(
        strand(
          [
            [x, y, 0],
            [x + sign * 0.11, y + 0.055, 0],
            [x + sign * 0.21, y + 0.1, 0],
          ],
          0.017,
          '#b6cc55',
          4,
        ),
      )
      leaflet(sign, x + sign * 0.19, y + 0.097, length, -sign * (1.27 - 0.145 * row))
    }
  }
  leaflet(1, 0.02, 0.86, 1.04, -0.05)
  return assemble(parts)
}

// Three helical blades around a central spine form the fusilli silhouette.
function fusilli() {
  const parts: BufferGeometry[] = [
    strand(
      [
        [0, -1.29, 0],
        [0, 0, 0],
        [0, 1.29, 0],
      ],
      0.108,
      '#82a831',
      10,
    ),
  ]
  for (let k = 0; k < 3; k++) {
    const g = new PlaneGeometry(1, 1, 12, 72)
    const pos = g.attributes.position,
      uv = g.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const t = uv.getY(i),
        u = uv.getX(i) * tau
      const angle = (t * 1.54 + k / 3) * tau
      const r = 0.282 + 0.225 * Math.cos(u),
        edge = 0.067 * Math.sin(u)
      pos.setXYZ(i, r * Math.cos(angle), 2.56 * (t - 0.5) + edge, r * Math.sin(angle))
    }
    g.computeVertexNormals()
    paint(g, (u, v) =>
      new Color('#aedb47').multiplyScalar(0.79 + 0.32 * Math.cos(u * tau) + 0.055 * Math.sin(52 * v)),
    )
    parts.push(g)
  }
  return assemble(parts)
}

const models = {
  redRice: () => rice(true),
  noodles,
  millet,
  milletEar,
  semiya,
  whiteRice: () => rice(false),
  moringa,
  fusilli,
}
const sizes: Record<Ingredient, number> = {
  redRice: 0.95,
  noodles: 0.96,
  millet: 0.88,
  milletEar: 1.27,
  semiya: 1.12,
  whiteRice: 0.87,
  moringa: 1.16,
  fusilli: 1.16,
}
export function createIngredients(scene: Scene, count: number) {
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: DoubleSide })
  const meshes = {} as Record<Ingredient, InstancedMesh>
  for (const kind of Object.keys(models) as Ingredient[]) {
    const mesh = new InstancedMesh(models[kind](), material, count)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.count = 0
    meshes[kind] = mesh
    scene.add(mesh)
  }
  const all = Object.values(meshes)
  const pose = new Object3D(),
    tint = new Color()
  return {
    begin() {
      for (const mesh of all) mesh.count = 0
    },
    put(
      product: number,
      i: number,
      weight: number,
      x: number,
      y: number,
      z: number,
      radius: number,
      spin: number,
      angle: number,
      hue: number,
    ) {
      if (weight < 0.008 || radius < 0.18) return
      const kind = shapeAt(product, i)
      const mesh = meshes[kind]
      const slot = mesh.count++
      const large = kind === 'moringa' || kind === 'noodles' || kind === 'milletEar' || kind === 'fusilli'
      const scale = (large ? Math.min(radius, 18) : radius) * sizes[kind] * weight
      pose.position.set(x, y, z)
      // Keep the long axis in view. Tumbling end-on made rice look round.
      const face = kind === 'moringa' || kind === 'noodles' || kind === 'semiya'
      pose.rotation.set(Math.sin(spin) * 0.45, face ? Math.sin(spin * 1.4) * 0.51 : spin, angle, 'ZXY')
      pose.scale.setScalar(scale)
      pose.updateMatrix()
      mesh.setMatrixAt(slot, pose.matrix)
      tint.setRGB(1, 0.82 + 0.18 * hue, 0.77 + 0.23 * hue).multiplyScalar(0.82 + hue * 0.43)
      mesh.setColorAt(slot, tint)
    },
    finish() {
      for (const mesh of all) {
        mesh.visible = mesh.count > 0
        if (!mesh.visible) continue
        mesh.instanceMatrix.needsUpdate = true
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      }
    },
    dispose() {
      for (const mesh of all) {
        scene.remove(mesh)
        mesh.geometry.dispose()
        mesh.dispose()
      }
      material.dispose()
    },
  }
}
