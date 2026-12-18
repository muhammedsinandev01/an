import { BufferAttribute, BufferGeometry } from 'three'

/*
 * Procedural paver, modelled on the blocks in AN Industries' own project reels:
 * a slate-faced concrete block with bevelled edges. The square block carries a
 * scored T-joint, so one unit reads as one rectangle and two squares.
 *
 * All lengths are in block widths (1 = one square block), not millimetres.
 * Set real sizes in content/site.js once the client confirms them.
 */
export const BLOCK = { w: 1, d: 1, t: 0.27, chamfer: 0.02, joint: 0.018 }
export const PITCH = BLOCK.w + BLOCK.joint

const T_JOINT = (w, d) => [
  { run: 'x', at: 0, from: -w / 2, to: w / 2 },
  { run: 'z', at: 0, from: 0, to: d / 2 },
]

const uniqueSorted = (a) =>
  [...a].sort((p, q) => p - q).filter((v, i, s) => i === 0 || v - s[i - 1] > 1e-4)

function gridLines(half, chamfer, joints, gw, segments) {
  const l = [-half, half]
  for (const f of [0.3, 1, 1.35]) l.push(-half + chamfer * f, half - chamfer * f)
  for (const at of joints) for (const f of [-0.62, -0.5, 0, 0.5, 0.62]) l.push(at + gw * f)
  for (let i = 1; i < segments; i++) l.push(-half + (2 * half * i) / segments)
  return uniqueSorted(l)
}

export function createPaverGeometry({
  w = BLOCK.w,
  d = BLOCK.d,
  t = BLOCK.t,
  chamfer = BLOCK.chamfer,
  scored = true,
  grooveWidth = 0.026,
  grooveDepth = 0.026,
  segments = 1, // extra subdivisions; >40 gives the hero its real relief
  relief = null, // (u, v) => 0..1 height sampler
  reliefAmount = 0.009,
  uvScale = 0.9,
} = {}) {
  const joints = scored ? T_JOINT(w, d) : []
  const xs = gridLines(w / 2, chamfer, joints.filter((j) => j.run === 'z').map((j) => j.at), grooveWidth, segments)
  const zs = gridLines(d / 2, chamfer, joints.filter((j) => j.run === 'x').map((j) => j.at), grooveWidth, Math.max(1, Math.round((segments * d) / w)))

  const surface = (x, z) => {
    const u = x * uvScale + 0.5
    const v = z * uvScale + 0.5
    const r = relief ? relief(u, v) - 0.5 : 0
    // Bevel: a quarter round whose radius wanders very slightly, as a cast edge does
    const c = chamfer * (1 + 0.16 * Math.sin(x * 9.1 + z * 5.3) * Math.cos(z * 8.3 - x * 4.1))
    const e = Math.min(w / 2 - Math.abs(x), d / 2 - Math.abs(z))
    let drop = 0
    if (e < c) drop = c - Math.sqrt(Math.max(0, c * c - (c - e) * (c - e)))
    let score = 0
    for (const j of joints) {
      const across = Math.abs((j.run === 'x' ? z : x) - j.at)
      const along = j.run === 'x' ? x : z
      const over = Math.max(0, j.from - along, along - j.to)
      const q = Math.hypot(across, over) / (grooveWidth / 2)
      if (q < 1) score = Math.max(score, 1 - q * q)
    }
    const k = Math.min(1, Math.max(0, (e - c * 1.3) / 0.08))
    const calm = k * k * (3 - 2 * k) * (1 - score)
    return {
      y: t - Math.max(drop, score * grooveDepth) + r * reliefAmount * calm,
      ao: 1 - 0.68 * Math.sqrt(score) - 0.22 * Math.min(1, drop / c),
      u,
      v,
    }
  }

  const pos = []
  const nor = []
  const uv = []
  const ao = []
  const side = []
  const index = []
  const nx = xs.length
  const nz = zs.length
  const eps = segments > 24 ? 0.35 / segments : 0.0012

  for (const z of zs)
    for (const x of xs) {
      const s = surface(x, z)
      const cx = Math.min(w / 2 - eps, Math.max(-w / 2 + eps, x))
      const cz = Math.min(d / 2 - eps, Math.max(-d / 2 + eps, z))
      const dx = (surface(cx + eps, cz).y - surface(cx - eps, cz).y) / (2 * eps)
      const dz = (surface(cx, cz + eps).y - surface(cx, cz - eps).y) / (2 * eps)
      const l = Math.hypot(dx, 1, dz)
      pos.push(x, s.y, z)
      nor.push(-dx / l, 1 / l, -dz / l)
      uv.push(s.u, s.v)
      ao.push(s.ao)
      side.push(0)
    }
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i
      index.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1)
    }

  // Sides reuse the top edge so the silhouette keeps its broken slate line
  const addSide = (line, at, axis, sign) => {
    const base = pos.length / 3
    const rows = [1, 0.5, 0]
    line.forEach((k) => {
      const x = axis === 'x' ? at : k
      const z = axis === 'x' ? k : at
      const top = surface(x, z).y
      rows.forEach((r) => {
        pos.push(x, top * r, z)
        nor.push(axis === 'x' ? sign : 0, 0, axis === 'x' ? 0 : sign)
        uv.push(k * uvScale * 1.6 + at, top * r * uvScale * 1.6)
        ao.push(0.62 + 0.3 * r)
        side.push(1)
      })
    })
    const R = rows.length
    const flip = axis === 'x' ? sign > 0 : sign < 0
    for (let i = 0; i < line.length - 1; i++)
      for (let r = 0; r < R - 1; r++) {
        const a = base + i * R + r
        const b = a + R
        if (flip) index.push(a, b, a + 1, b, b + 1, a + 1)
        else index.push(a, a + 1, b, b, a + 1, b + 1)
      }
  }
  addSide(zs, w / 2, 'x', 1)
  addSide(zs, -w / 2, 'x', -1)
  addSide(xs, d / 2, 'z', 1)
  addSide(xs, -d / 2, 'z', -1)

  const b = pos.length / 3
  ;[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    pos.push((sx * w) / 2, 0, (sz * d) / 2)
    nor.push(0, -1, 0)
    uv.push(sx * 0.5, sz * 0.5)
    ao.push(0.6)
    side.push(1)
  })
  index.push(b, b + 1, b + 2, b + 1, b + 3, b + 2)

  const g = new BufferGeometry()
  const f = (n, arr, size) => g.setAttribute(n, new BufferAttribute(new Float32Array(arr), size))
  f('position', pos, 3)
  f('normal', nor, 3)
  f('uv', uv, 2)
  f('aAo', ao, 1)
  f('aSide', side, 1)
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}

/* Bilinear, wrapping sampler over a greyscale height image */
export function heightSampler(image) {
  const n = 512
  const c = document.createElement('canvas')
  c.width = c.height = n
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0, n, n)
  const px = ctx.getImageData(0, 0, n, n).data
  const at = (x, y) => px[(((y % n) + n) % n * n + (((x % n) + n) % n)) * 4] / 255
  return (u, v) => {
    const x = u * n - 0.5
    const y = (1 - v) * n - 0.5
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const fx = x - x0
    const fy = y - y0
    return (
      (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) +
      (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy
    )
  }
}
