import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Fog, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PMREMGenerator, RepeatWrapping, Scene, Vector3, BackSide, BoxGeometry } from 'three'
import { hero } from '../heroState'

const mix = (a, b, t) => a + (b - a) * t
const C = (hex) => new Color(hex)
const SKY = { studio: C('#17191b'), day: C('#d4d3cd'), dusk: C('#3a4149') }
const GROUND = { studio: C('#131516'), day: C('#c4c0b5'), dusk: C('#8f8f8c') }
const SUN = { studio: C('#fff1e2'), day: C('#fff2dd'), dusk: C('#f0a271') }

const blend = (out, set, day, dusk) => out.copy(set.studio).lerp(set.day, day).lerp(set.dusk, dusk)

/* Softboxes, rendered once into a small environment map */
function makeEnvironment(gl) {
  const s = new Scene()
  const panel = (w, h, pos, v, tint = '#ffffff') => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: C(tint).multiplyScalar(v), side: 2 }))
    m.position.set(...pos)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  s.add(new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: C('#1c2023'), side: BackSide })))
  panel(12, 5, [0, 11, -7], 9, '#eef4ff')
  panel(2.2, 12, [-12, 4, 2], 7, '#ffe9d2')
  panel(1.6, 10, [12, 3, -4], 8, '#dfeaff')
  panel(13, 7, [5, 5, 13], 2.1, '#e6edf5') // camera-side fill, so bevels never go black
  panel(20, 20, [0, -14, 0], 0.12)
  const pm = new PMREMGenerator(gl)
  const rt = pm.fromScene(s, 0.04)
  pm.dispose()
  s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
  return rt.texture
}

export function Studio({ slate, quality }) {
  const { scene, gl } = useThree()
  const sun = useRef()
  const rim = useRef()
  const hemi = useRef()
  const porch = useRef()
  const dust = useRef()
  const c = useMemo(() => new Color(), [])

  const groundMat = useMemo(() => {
    const n = slate.normal.clone()
    n.wrapS = n.wrapT = RepeatWrapping
    n.repeat.set(260, 260)
    const m = new MeshStandardMaterial({ color: '#26292b', roughness: 0.62, normalMap: n })
    m.normalScale.set(0.16, 0.16)
    return m
  }, [slate])

  const dustGeo = useMemo(() => {
    const n = quality.dust
    const p = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      p[i * 3] = (Math.random() - 0.5) * 6
      p[i * 3 + 1] = Math.random() * 3
      p[i * 3 + 2] = (Math.random() - 0.5) * 5
    }
    return new BufferGeometry().setAttribute('position', new BufferAttribute(p, 3))
  }, [quality.dust])

  useLayoutEffect(() => {
    scene.environment = makeEnvironment(gl)
    scene.background = new Color('#17191b')
    scene.fog = new Fog('#17191b', 6, 15)
    return () => { scene.environment?.dispose(); scene.environment = null }
  }, [scene, gl])

  const target = useMemo(() => new Vector3(), [])
  useFrame(({ clock }) => {
    const { day, dusk, light, pointer, ambient, cam } = hero
    blend(scene.background, SKY, day, dusk)
    scene.fog.color.copy(scene.background)
    const reach = Math.hypot(cam.x - cam.tx, cam.y - cam.ty, cam.z - cam.tz)
    scene.fog.near = mix(reach * 1.02, mix(reach * 1.2, reach * 1.1, dusk), day)
    scene.fog.far = mix(reach * 2.3, mix(reach * 2.6, reach * 2.35, dusk), day)
    groundMat.color.copy(blend(c, GROUND, day, dusk))
    groundMat.roughness = mix(0.7, 0.97, day)
    groundMat.envMapIntensity = mix(0.1, 1, day)
    scene.environmentIntensity = mix(0.8, mix(0.5, 0.42, dusk), day)

    // The key light follows the pointer, raking across the slate relief
    const s = sun.current
    const px = pointer.x * 1.5 * (1 - day)
    target.set(mix(light.x + px, mix(-34, -44, dusk), day), mix(light.y - pointer.y * 0.8 * (1 - day), mix(48, 20, dusk), day), mix(light.z, mix(22, 17, dusk), day))
    s.position.copy(target)
    s.intensity = mix(light.i, mix(3.5, 1.35, dusk), day)
    s.color.copy(blend(c, SUN, day, dusk))
    s.target.position.set(mix(0, 0, day), mix(0.6, 0, day), mix(0, -3, day))
    s.target.updateMatrixWorld()
    if (quality.shadows) {
      const r = mix(3.4 + Math.max(0, cam.y - 4) * 0.5, 44, Math.min(1, day * 1.6))
      const sc = s.shadow.camera
      if (Math.abs(sc.right - r) > 0.02) {
        sc.left = sc.bottom = -r
        sc.right = sc.top = r
        sc.near = 0.1
        sc.far = mix(16, 150, Math.min(1, day * 4))
        sc.updateProjectionMatrix()
      }
      s.shadow.normalBias = mix(0.008, 0.06, day)
    }
    rim.current.intensity = mix(5, 0, day)
    hemi.current.intensity = mix(0.36, mix(1.1, 0.72, dusk), day)
    hemi.current.color.copy(c.set('#f4f4f0').lerp(SKY.dusk, dusk * 0.5))
    porch.current.intensity = dusk * 420
    dust.current.visible = ambient > 0.01
    dust.current.material.opacity = 0.32 * ambient
    dust.current.rotation.y = clock.elapsedTime * 0.015
  })

  return (
    <>
      <directionalLight ref={sun} castShadow={quality.shadows} shadow-mapSize={[quality.shadowMap, quality.shadowMap]} shadow-bias={-0.0004} shadow-radius={3} />
      <directionalLight ref={rim} position={[4.2, 2.1, -4]} color="#cfe0f2" />
      <hemisphereLight ref={hemi} groundColor="#a39f95" />
      <pointLight ref={porch} position={[9.5, 8.2, -13]} color="#ffb26b" distance={34} decay={1.9} />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.012} receiveShadow material={groundMat}>
        <planeGeometry args={[420, 420]} />
      </mesh>
      <points ref={dust} geometry={dustGeo}>
        <pointsMaterial size={0.014} color="#e9e4da" transparent opacity={0.3} depthWrite={false} blending={AdditiveBlending} />
      </points>
    </>
  )
}
