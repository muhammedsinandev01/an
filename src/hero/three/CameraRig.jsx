import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { hero } from '../heroState'

/* Applies the scripted shot, plus a slight pointer drift. sx/sy slide the frame without changing perspective. */
export function CameraRig() {
  const drift = useRef({ x: 0, y: 0 })
  useFrame(({ camera, size }) => {
    const { cam, pointer } = hero
    const d = drift.current
    d.x += (pointer.x - d.x) * 0.06
    d.y += (pointer.y - d.y) * 0.06
    const reach = Math.hypot(cam.x - cam.tx, cam.y - cam.ty, cam.z - cam.tz)
    camera.position.set(cam.x + d.x * reach * 0.022, cam.y - d.y * reach * 0.016, cam.z)
    camera.lookAt(cam.tx, cam.ty, cam.tz)
    camera.fov = cam.fov
    camera.setViewOffset(size.width, size.height, -cam.sx * size.width, cam.sy * size.height, size.width, size.height)
  })
  return null
}
