import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { Vector3 } from 'three'
import { hero } from '../heroState'
import { BLOCK } from './paverGeometry'

const T = BLOCK.t - 0.135 // anchors are relative to the block's pivot
const B = -0.135
export const CALLOUTS = {
  face: { at: [-0.22, T, -0.27], dx: -70, dy: -84, pdx: 30, pdy: -62 },
  joint: { at: [0, T - 0.02, 0.3], dx: 190, dy: 70, pdx: 60, pdy: 96 },
  edge: { at: [-0.47, T - 0.008, 0.49], dx: -150, dy: 34, pdx: -30, pdy: 72 },
  body: { at: [0.5, 0, -0.3], dx: 40, dy: -128, pdx: -8, pdy: -110 },
}
export const DIMS = {
  length: { a: [-0.5, B, 0.64], b: [0.5, B, 0.64] },
  width: { a: [0.64, B, 0.5], b: [0.64, B, -0.5] },
  thickness: { a: [-0.6, B, 0.5], b: [-0.6, T, 0.5] },
}

/* Projects block-space anchors to screen and writes straight to the SVG/HTML overlay */
export function Annotations({ overlay, pivotRef }) {
  const v = useMemo(() => new Vector3(), [])
  const w = useMemo(() => new Vector3(), [])
  useFrame(({ camera, size }) => {
    const el = overlay.current
    const pivot = pivotRef.current
    if (!el || !pivot) return
    const any = hero.ann.face + hero.ann.joint + hero.ann.edge + hero.ann.body + hero.ann.dims
    el.root.style.visibility = any > 0.001 ? 'visible' : 'hidden'
    if (any <= 0.001) return
    camera.updateMatrixWorld()
    pivot.updateMatrixWorld()
    const put = (p, out) => {
      out.fromArray(p).applyMatrix4(pivot.matrixWorld).project(camera)
      out.x = ((out.x + 1) / 2) * size.width
      out.y = ((1 - out.y) / 2) * size.height
      return out
    }
    const narrow = size.width < 760
    for (const id in CALLOUTS) {
      const k = hero.ann[id]
      const c = CALLOUTS[id]
      const n = el[id]
      if (!n) continue
      put(c.at, v)
      const dx = narrow ? c.pdx : c.dx
      const dy = narrow ? c.pdy : c.dy
      const line = Math.min(1, k * 1.6)
      const lw = n.label.offsetWidth
      const ex = Math.min(size.width - 16, Math.max(16, v.x + dx))
      const ey = v.y + dy
      n.path.setAttribute('d', `M${v.x} ${v.y}L${v.x + (ex - v.x) * line} ${v.y + (ey - v.y) * line}`)
      n.dot.setAttribute('cx', v.x)
      n.dot.setAttribute('cy', v.y)
      n.dot.setAttribute('r', 4 * Math.min(1, k * 4))
      n.path.style.opacity = k > 0.01 ? 1 : 0
      const left = dx < 0 ? ex - lw * 0.5 : ex
      const lx = Math.min(size.width - lw - 14, Math.max(14, left))
      const lh = n.label.offsetHeight
      const ly = Math.min(size.height - lh - 10, Math.max(74, dy < 0 ? ey - lh - 6 : ey + 6))
      n.label.style.transform = `translate(${lx}px, ${ly}px)`
      n.label.style.opacity = Math.max(0, (k - 0.45) / 0.55)
    }
    const g = hero.ann.dims
    for (const id in DIMS) {
      const n = el[id]
      if (!n) continue
      put(DIMS[id].a, v)
      put(DIMS[id].b, w)
      const mx = (v.x + w.x) / 2
      const my = (v.y + w.y) / 2
      const ax = mx + (v.x - mx) * g
      const ay = my + (v.y - my) * g
      const bx = mx + (w.x - mx) * g
      const by = my + (w.y - my) * g
      const l = Math.hypot(w.x - v.x, w.y - v.y) || 1
      const tx = (-(w.y - v.y) / l) * 7
      const ty = ((w.x - v.x) / l) * 7
      n.path.setAttribute('d', `M${ax} ${ay}L${bx} ${by}M${ax - tx} ${ay - ty}L${ax + tx} ${ay + ty}M${bx - tx} ${by - ty}L${bx + tx} ${by + ty}`)
      n.path.style.opacity = g > 0.01 ? 1 : 0
      const ox = narrow && id === 'thickness' ? -12 : id === 'length' ? -n.label.offsetWidth / 2 : id === 'width' ? 14 : -n.label.offsetWidth - 14
      const tall = narrow && id === 'thickness'
      const oy = tall ? -l / 2 - n.label.offsetHeight - 10 : id === 'length' ? 14 : -n.label.offsetHeight / 2 + (id === 'width' ? 10 : 0)
      n.label.style.transform = `translate(${Math.max(10, Math.min(size.width - n.label.offsetWidth - 10, mx + ox))}px, ${my + oy}px)`
      n.label.style.opacity = Math.max(0, (g - 0.5) * 2)
    }
  })
  return null
}
