import { PITCH } from './paverGeometry'

/*
 * Laying patterns read off the client's finished projects.
 * Each returns [{ x, z, tone }], centred on the origin.
 */

// Two greys, each row half a step along: diagonal bands (institution yard reel, Feb 2026)
export function halfStep({ inside, tones = ['charcoal', 'grey'], accent = () => null, reach = 24 }) {
  const out = []
  for (let j = -reach; j <= reach; j++)
    for (let i = -reach * 2; i <= reach * 2; i++) {
      const x = (i + j * 0.5) * PITCH
      const z = j * PITCH
      if (!inside(x, z, i, j)) continue
      out.push({ x, z, i, j, tone: accent(i, j) ?? tones[((i % 2) + 2) % 2] })
    }
  return out
}

// Red blocks set on a regular beat through the field (temple courtyard reel, Mar 2026)
export const redBeat = (i, j) => (((j % 4) + 4) % 4 === 1 && (((i + (j - 1) / 2) % 6) + 6) % 6 === 1 ? 'red' : null)

// 3 x 3 chequer with the centre reversed (car porch reels, Mar 2026)
export function chequer({ nx, nz, tones = ['charcoal', 'white'] }) {
  const out = []
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const big = (Math.floor(i / 3) + Math.floor(j / 3)) % 2
      const centre = i % 3 === 1 && j % 3 === 1 ? 1 : 0
      out.push({ x: (i - (nx - 1) / 2) * PITCH, z: (j - (nz - 1) / 2) * PITCH, tone: tones[(big + centre) % 2], i, j })
    }
  return out
}
