import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { InstancedBufferAttribute, Matrix4 } from 'three'
import { createPaverGeometry } from './paverGeometry'
import { createFlyDepthMaterial, createSlateMaterial, tone } from './slateMaterial'
import { halfStep, redBeat } from './layouts'
import { hero } from '../heroState'

const rand = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

export const LAST_SLOT = { i: 1, j: 1 } // the red block that closes the first cluster

const CLUSTER = 3.15

/* Yard plus the drive that leads out through the gate */
export const YARD = { x: 16.3, back: -11.4, front: 12.7, driveX: 4.65, driveEnd: 24.8 }
export const insideYard = (x, z) =>
  (Math.abs(x) < YARD.x && z > YARD.back && z < YARD.front) || (Math.abs(x - 5) < YARD.driveX && z >= YARD.front && z < YARD.driveEnd)

export function InterlockField({ slate, quality }) {
  const ref = useRef()
  const uniforms = useMemo(() => ({ uAssemble: { value: 0 }, uSpread: { value: 0 } }), [])
  const geometry = useMemo(() => createPaverGeometry({ segments: 1 }), [])
  const material = useMemo(() => createSlateMaterial(slate, { instanced: true, uniforms }), [slate, uniforms])
  const depth = useMemo(() => createFlyDepthMaterial(uniforms), [uniforms])

  const blocks = useMemo(() => {
    const all = halfStep({ inside: (x, z, i, j) => insideYard(x, z) && !(i === 0 && j === 0), accent: redBeat, reach: 26 })
    return all.map((b, n) => {
      const r = Math.hypot(b.x, b.z * 1.05)
      const near = r < CLUSTER
      const a = Math.atan2(b.z, b.x) + (rand(n) - 0.5) * 0.9
      const last = b.i === LAST_SLOT.i && b.j === LAST_SLOT.j
      let fly, spin
      if (last) {
        fly = [0, 3.1, 0, 0.7]
        spin = [0.35, 1.2, 0.2, 0]
      } else if (near) {
        const far = 3.2 + rand(n + 9) * 3
        fly = [Math.cos(a) * far, 0.7 + rand(n + 3) * 2.2, Math.sin(a) * far, Math.min(0.56, (r / CLUSTER) * 0.46 + rand(n + 5) * 0.1)]
        spin = [(rand(n + 1) - 0.5) * 2.6, (rand(n + 2) - 0.5) * 2.8, (rand(n + 4) - 0.5) * 2.6, 0]
      } else {
        fly = [Math.cos(a) * 0.8, 1.6 + rand(n + 3) * 1.2, Math.sin(a) * 0.8, Math.min(0.7, ((r - CLUSTER) / 24) * 0.66 + rand(n + 5) * 0.04)]
        spin = [(rand(n + 1) - 0.5) * 0.9, (rand(n + 2) - 0.5) * 0.7, (rand(n + 4) - 0.5) * 0.9, 1]
      }
      return { ...b, fly, spin, last, off: [rand(n + 7) * 7, rand(n + 8) * 7], shade: 0.88 + rand(n + 6) * 0.22 }
    })
  }, [])

  useLayoutEffect(() => {
    const mesh = ref.current
    const m = new Matrix4()
    const fly = new Float32Array(blocks.length * 4)
    const spin = new Float32Array(blocks.length * 4)
    const off = new Float32Array(blocks.length * 2)
    blocks.forEach((b, n) => {
      mesh.setMatrixAt(n, m.makeTranslation(b.x, 0, b.z))
      mesh.setColorAt(n, tone(b.last ? 'red' : b.tone).multiplyScalar(b.shade))
      fly.set(b.fly, n * 4)
      spin.set(b.spin, n * 4)
      off.set(b.off, n * 2)
    })
    mesh.geometry.setAttribute('aFly', new InstancedBufferAttribute(fly, 4))
    mesh.geometry.setAttribute('aSpin', new InstancedBufferAttribute(spin, 4))
    mesh.geometry.setAttribute('aOff', new InstancedBufferAttribute(off, 2))
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  }, [blocks])

  useEffect(() => () => { geometry.dispose(); material.dispose(); depth.dispose() }, [geometry, material, depth])

  useFrame(() => {
    uniforms.uAssemble.value = hero.assemble
    uniforms.uSpread.value = hero.spread
    ref.current.visible = hero.assemble > 0.001
  })

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, blocks.length]}
      customDepthMaterial={depth}
      castShadow={quality.shadows}
      receiveShadow
      frustumCulled={false}
    />
  )
}
