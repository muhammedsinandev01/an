import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { createPaverGeometry, heightSampler } from './paverGeometry'
import { createSlateMaterial, TONES } from './slateMaterial'
import { hero } from '../heroState'

/* The single block of scenes 1 and 2: dense mesh, real relief on the silhouette */
export function HeroPaver({ slate, quality, pivotRef }) {
  const pivot = useRef()
  const geometry = useMemo(
    () => {
      let relief = null // if the height map can't be read, the normal map still carries the texture
      try { relief = heightSampler(slate.heightImage) } catch { /* tainted canvas */ }
      return createPaverGeometry({ segments: quality.heroSegments, relief })
    },
    [slate, quality.heroSegments],
  )
  const material = useMemo(() => createSlateMaterial(slate, { color: TONES.charcoal, detail: 0.3 }), [slate])
  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])

  useFrame(({ clock }) => {
    const { paver, ambient, pointer } = hero
    const t = clock.elapsedTime
    const g = pivot.current
    g.position.set(0, paver.y + 0.135 + Math.sin(t * 0.7) * 0.018 * ambient, 0)
    g.rotation.set(
      paver.rx + (pointer.y * 0.16 + Math.sin(t * 0.43) * 0.015) * ambient,
      paver.ry + pointer.x * 0.28 * ambient,
      paver.rz + Math.sin(t * 0.37) * 0.012 * ambient,
    )
    if (pivotRef) pivotRef.current = g
  })

  return (
    <group ref={pivot}>
      <mesh geometry={geometry} material={material} position-y={-0.135} castShadow={quality.shadows} receiveShadow />
    </group>
  )
}
