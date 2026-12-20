// The native MonstarX workspace does not import npm packages or standalone/.
// Load both modules from the same pinned release so they share one Three instance.
const [local] = Object.values(import.meta.glob('/standalone/three.ts', { eager: true }))
const release = 'https://cdn.jsdelivr.net/npm/three@0.187.0'
const [engine, geometry] = local
  ? [local, local]
  : await Promise.all([
      import(/* @vite-ignore */ release + '/+esm'),
      import(/* @vite-ignore */ release + '/examples/jsm/utils/BufferGeometryUtils.js/+esm'),
    ])

export const {
  AmbientLight,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  Float32BufferAttribute,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} = engine
export const { mergeGeometries } = geometry
