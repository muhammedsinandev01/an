import { Component, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ACESFilmicToneMapping, PCFShadowMap } from 'three'
import { loadSlate } from './three/slateMaterial'
import { HeroPaver } from './three/HeroPaver'
import { InterlockField } from './three/InterlockField'
import { Courtyard } from './three/Courtyard'
import { Studio } from './three/Studio'
import { CameraRig } from './three/CameraRig'
import { Annotations } from './three/Annotations'

/* If frames run long, step the pixel ratio down until they don't */
function AdaptiveResolution({ max }) {
  const setDpr = useThree((s) => s.setDpr)
  const s = useRef({ n: 0, t: 0, dpr: Math.min(max, window.devicePixelRatio || 1) })
  useFrame((_, dt) => {
    const k = s.current
    if (dt > 0.5) return
    k.n++
    k.t += dt
    if (k.n < 45) return
    const ms = (k.t / k.n) * 1000
    k.n = k.t = 0
    if (ms > 27 && k.dpr > 0.75) setDpr((k.dpr = Math.max(0.75, k.dpr * 0.82)))
  })
  return null
}

function Ready({ onReady }) {
  const { gl, scene, camera } = useThree()
  const n = useRef(0)
  useEffect(() => { gl.compile(scene, camera) }, [gl, scene, camera])
  useFrame(() => { if (++n.current === 2) onReady?.() })
  return null
}

class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e) { this.props.onFail?.(e) }
  render() { return this.state.failed ? null : this.props.children }
}

export default function HeroCanvas({ overlay, active, quality, onReady, onFail }) {
  const [slate, setSlate] = useState(null)
  const pivotRef = useRef(null)

  useEffect(() => {
    let live = true
    loadSlate('/assets/', quality.anisotropy).then((s) => live && setSlate(s), onFail)
    return () => { live = false }
  }, [quality.anisotropy, onFail])

  return (
    <Guard onFail={onFail}>
      <Canvas
        shadows={{ type: PCFShadowMap }}
        dpr={Math.min(quality.maxDpr, window.devicePixelRatio || 1)}
        frameloop={active ? 'always' : 'never'}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.02 }}
        camera={{ fov: 26, near: 0.08, far: 420, position: [0, 1.9, 4.9] }}
        onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onFail?.(e) })}
        aria-hidden="true"
        tabIndex={-1}
      >
        <CameraRig />
        {slate && (
          <>
            <Studio slate={slate} quality={quality} />
            <HeroPaver slate={slate} quality={quality} pivotRef={pivotRef} />
            <InterlockField slate={slate} quality={quality} />
            <Courtyard />
            <Annotations overlay={overlay} pivotRef={pivotRef} />
            <Ready onReady={onReady} />
            <AdaptiveResolution max={quality.maxDpr} />
          </>
        )}
      </Canvas>
    </Guard>
  )
}
