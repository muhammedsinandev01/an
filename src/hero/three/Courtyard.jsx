import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, IcosahedronGeometry,
  Matrix4, MeshStandardMaterial, Quaternion, TubeGeometry, Vector3, Euler,
} from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { hero } from '../heroState'

/*
 * A white architectural model, so the paving stays the only "real" material in
 * the shot. Massing follows the homes in the client's reels: flat projecting
 * slabs, a pillared porch and a tiled, sloping wing.
 */
const BOXES = [
  // x, y, z, w, h, d, material, delay
  [0, 0, -19, 27, 1, 15.4, 'stone', 0],
  [-2.6, 0, -10.9, 9, 0.5, 1.6, 'stone', 0.05],
  [-5, 1, -19.6, 15.5, 8.8, 12.4, 'plaster', 0.08],
  [8.4, 1, -22.2, 10.4, 8.8, 7.6, 'plaster', 0.12],
  [2.2, 9.8, -17.6, 30.4, 0.8, 17.6, 'slab', 0.34],
  [5.2, 0.5, -10.6, 0.9, 9.3, 0.9, 'plaster', 0.2],
  [14.6, 0.5, -10.6, 0.9, 9.3, 0.9, 'plaster', 0.24],
  [5.2, 0.5, -10.6, 1.06, 4.6, 1.06, 'clad', 0.26],
  [14.6, 0.5, -10.6, 1.06, 4.6, 1.06, 'clad', 0.28],
  [-3.4, 10.6, -20, 14.4, 8, 10.6, 'plaster', 0.42],
  [-2.6, 18.6, -19, 18.8, 0.75, 14, 'slab', 0.6],
  [10.4, 10.6, -9.2, 13.6, 1.5, 0.35, 'plaster', 0.5],
  [17.1, 10.6, -15.4, 0.35, 1.5, 12.6, 'plaster', 0.52],
  [-11.4, 1, -13, 1.1, 17.6, 2.4, 'clad', 0.45],
  [-18.6, 0, -19, 8.6, 7, 12, 'plaster', 0.16],
  // openings
  [-2.4, 1, -13.34, 3.1, 7.2, 0.2, 'door', 0.3],
  [-8, 3.4, -13.34, 3.6, 4.6, 0.2, 'glass', 0.32],
  [2, 3.4, -13.34, 2.2, 4.6, 0.2, 'glass', 0.32],
  [8.4, 1, -18.36, 6.4, 7.2, 0.2, 'glass', 0.34],
  [-6.6, 11.4, -14.64, 4.6, 5.8, 0.2, 'glass', 0.62],
  [0.6, 11.4, -14.64, 3.2, 5.8, 0.2, 'glass', 0.64],
  [-18.6, 2.6, -12.94, 4.4, 3.2, 0.2, 'glass', 0.3],
  // compound wall, posts, kerbs
  [-16.6, 0, -2, 0.7, 4.4, 30, 'plaster', 0.1],
  [16.6, 0, -2, 0.7, 4.4, 30, 'plaster', 0.14],
  [-8.4, 0, 13.1, 17.1, 4.4, 0.8, 'plaster', 0.2],
  [13.4, 0, 13.1, 7.1, 4.4, 0.8, 'plaster', 0.24],
  [0.4, 0, 13.2, 1.3, 5.8, 1.3, 'clad', 0.3],
  [9.6, 0, 13.2, 1.3, 5.8, 1.3, 'clad', 0.32],
  [0.2, 0, 19.2, 0.8, 0.5, 11.4, 'stone', 0.08],
  [9.8, 0, 19.2, 0.8, 0.5, 11.4, 'stone', 0.08],
  [5, 0, 30.4, 190, 0.16, 11, 'road', 0],
]

const ROOF = { x: -18.6, y: 7, z: -19, w: 10.6, d: 14, h: 4.4 }

function roofGeometry({ w, d, h }) {
  const g = new BufferGeometry()
  const a = w / 2
  const b = d / 2
  const e = 0.35
  const v = [
    -a, 0, b, 0, h, b, 0, h, -b, -a, 0, b, 0, h, -b, -a, 0, -b,
    a, 0, b, a, 0, -b, 0, h, -b, a, 0, b, 0, h, -b, 0, h, b,
    -a, 0, b, a, 0, b, 0, h, b, -a, 0, -b, 0, h, -b, a, 0, -b,
    -a, -e, b, a, -e, b, a, 0, b, -a, -e, b, a, 0, b, -a, 0, b,
  ]
  g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3))
  g.computeVertexNormals()
  return g
}

function palmGeometry() {
  const parts = []
  const curve = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0.5, 6, 0.2), new Vector3(0.3, 12, 0.5), new Vector3(1.2, 17, 0.4)])
  parts.push(new TubeGeometry(curve, 14, 0.3, 6).toNonIndexed())
  const top = new Vector3(1.2, 17, 0.4)
  const verts = []
  const fronds = 13
  for (let f = 0; f < fronds; f++) {
    const a = (f / fronds) * Math.PI * 2 + (f % 2) * 0.2
    const lift = f % 3 === 0 ? 2.6 : f % 3 === 1 ? 1.3 : 0.2
    const L = 6.6 + (f % 3) * 0.5
    const dir = new Vector3(Math.cos(a), 0, Math.sin(a))
    const lat = new Vector3(-dir.z, 0, dir.x)
    const at = (s) => top.clone().addScaledVector(dir, L * s).add(new Vector3(0, lift * s * 1.9 - (4.2 + lift) * s * s, 0))
    const n = 13
    for (let k = 1; k < n; k++) {
      const s = k / n
      const p = at(s)
      const p2 = at(Math.min(1, s + 0.05))
      const len = 1.75 * Math.sin(Math.PI * Math.min(1, s * 0.86 + 0.12))
      for (const side of [-1, 1]) {
        const tip = at(Math.min(1, s + 0.13)).addScaledVector(lat, side * len).add(new Vector3(0, -len * 0.42, 0))
        verts.push(p, p2, tip)
      }
    }
  }
  const g = new BufferGeometry().setFromPoints(verts)
  g.computeVertexNormals()
  parts.push(g)
  return mergeGeometries(parts.map((p) => { const c = p.clone(); for (const k of Object.keys(c.attributes)) if (k !== 'position' && k !== 'normal') c.deleteAttribute(k); return c }))
}

function treeGeometry() {
  const blobs = [[0, 8, 0, 3.6], [2.4, 6.8, 0.8, 2.6], [-2.2, 7, -0.9, 2.8], [0.6, 6.4, 2.4, 2.5], [-0.4, 10.2, 0.2, 2.6]]
  const strip = (g) => { const c = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(c.attributes)) if (k !== 'position' && k !== 'normal') c.deleteAttribute(k); return c }
  const parts = blobs.map(([x, y, z, r], n) => {
    const g = mergeVertices(strip(new IcosahedronGeometry(r, 5)).deleteAttribute('normal'), 0.001)
    const p = g.attributes.position
    const v = new Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      const k = 1 + 0.13 * Math.sin(v.x * 2.7 + n) * Math.sin(v.y * 2.9) * Math.cos(v.z * 2.3) + 0.07 * Math.sin(v.x * 5 + v.z * 4) * Math.sin(v.y * 5)
      p.setXYZ(i, v.x * k + x, v.y * k * 0.86 + y, v.z * k + z)
    }
    g.computeVertexNormals()
    return strip(g)
  })
  parts.push(strip(new CylinderGeometry(0.28, 0.45, 6, 7).translate(0, 3, 0)))
  return mergeGeometries(parts)
}

const PALMS = [[-24, -13, 1, 0.3], [-30, -2, 1.12, 2.1], [24, -20, 1.1, 4], [29, -13, 1.2, 1], [-29, -20, 1.15, 5], [-33, -13, 0.95, 3], [-8, -33, 1.25, 2.6], [14, -34, 1.1, 0.8], [34, 4, 1.15, 5.4], [-37, 2, 1, 1.4]]
const TREES = [[-25, 1, 0.62, 0], [24, -5, 0.95, 1], [-31, -9, 1.3, 2], [30, -22, 1.4, 3], [-20, -34, 1.35, 4], [2, -37, 1.5, 5], [24, -35, 1.4, 1.6], [-38, 14, 0.8, 2.5], [29, 14, 1, 0.7], [-40, -24, 1.4, 3.3], [38, -9, 1.2, 5.1], [-12, 19.5, 0.42, 4.2], [31, 2, 0.95, 2.2], [42, 12, 1.1, 1], [-47, 5, 1.2, 0]]
const SHRUBS = [-9, -6.6, -4.4, -2, 0.2, 2.6, 5, 7.6, 10].flatMap((z, i) => [[-15.6, z, 0.155 + (i % 3) * 0.03, i], ...(i % 2 ? [[15.7, z, 0.15 + (i % 2) * 0.03, i + 3]] : [])])

const grow = (p, delay, span = 0.3) => {
  const t = Math.min(1, Math.max(0, (p * (1 + span * 0.2) - delay) / span))
  return 1 - Math.pow(1 - t, 4)
}

function Planting({ geometry, items, material, delay, base = 0 }) {
  const ref = useRef()
  const last = useRef(-1)
  const tmp = useMemo(() => ({ m: new Matrix4(), q: new Quaternion(), p: new Vector3(), s: new Vector3(), e: new Euler() }), [])
  useFrame(() => {
    if (last.current === hero.build) return
    last.current = hero.build
    items.forEach(([x, z, s, r], n) => {
      const k = Math.max(0.0001, grow(hero.build, delay + (n / items.length) * 0.3, 0.36)) * s
      tmp.m.compose(tmp.p.set(x, base * s, z), tmp.q.setFromEuler(tmp.e.set(0, r, 0)), tmp.s.set(k, k, k))
      ref.current.setMatrixAt(n, tmp.m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow receiveShadow frustumCulled={false} />
}

export function Courtyard() {
  const group = useRef()
  const boxes = useRef([])
  const roof = useRef()
  const box = useMemo(() => new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), [])
  const geo = useMemo(() => ({ roof: roofGeometry(ROOF), palm: palmGeometry(), tree: treeGeometry() }), [])
  const mats = useMemo(() => {
    const std = (color, o = {}) => new MeshStandardMaterial({ color, roughness: 0.92, ...o })
    return {
      plaster: std('#e8e6e0'),
      slab: std('#f2f1ec'),
      stone: std('#bdbbb4'),
      road: std('#6e7172'),
      clad: std('#96563f'),
      door: std('#7a4b30', { roughness: 0.6 }),
      roof: std('#b4614a', { side: 2 }),
      glass: std('#39444b', { roughness: 0.12, emissive: new Color('#ffb066'), emissiveIntensity: 0 }),
      palm: std('#8d9a7c', { side: 2 }),
      tree: std('#9aa58c'),
    }
  }, [])
  useEffect(() => () => { box.dispose(); Object.values(geo).forEach((g) => g.dispose()); Object.values(mats).forEach((m) => m.dispose()) }, [box, geo, mats])
  useLayoutEffect(() => { group.current.visible = false }, [])

  useFrame(() => {
    const on = hero.build > 0.0005
    group.current.visible = on
    if (!on) return
    BOXES.forEach(([, , , , h, , , delay], i) => {
      const k = grow(hero.build, delay)
      const m = boxes.current[i]
      m.scale.y = Math.max(0.0001, h * k)
      m.visible = k > 0.002
    })
    const r = grow(hero.build, 0.5)
    roof.current.scale.y = Math.max(0.0001, r)
    roof.current.position.y = ROOF.y * grow(hero.build, 0.16)
    roof.current.visible = r > 0.002
    mats.glass.emissiveIntensity = hero.dusk * 2.4
  })

  return (
    <group ref={group}>
      {BOXES.map(([x, y, z, w, h, d, mat], i) => (
        <mesh key={i} ref={(m) => (boxes.current[i] = m)} geometry={box} material={mats[mat]} position={[x, y, z]} scale={[w, h, d]} castShadow receiveShadow />
      ))}
      <mesh ref={roof} geometry={geo.roof} material={mats.roof} position={[ROOF.x, ROOF.y, ROOF.z]} castShadow receiveShadow />
      <Planting geometry={geo.palm} material={mats.palm} items={PALMS} delay={0.3} />
      <Planting geometry={geo.tree} material={mats.tree} items={TREES} delay={0.2} />
      <Planting geometry={geo.tree} material={mats.tree} items={SHRUBS} delay={0.4} base={-4.6} />
    </group>
  )
}
