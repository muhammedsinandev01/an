export const prefersReducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

let webgl
export function hasWebGL() {
  if (webgl !== undefined) return webgl
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    webgl = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webgl = false
  }
  return webgl
}

/* Three tiers: geometry, shadows and pixel ratio scale together */
export function pickQuality() {
  const small = Math.min(innerWidth, innerHeight) < 560
  const touch = matchMedia('(pointer: coarse)').matches
  const lean = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 8) <= 3
  if (small || (touch && lean)) return { tier: 'small', heroSegments: 84, shadows: true, shadowMap: 1024, dust: 60, maxDpr: 1.5, anisotropy: 2 }
  if (touch || lean) return { tier: 'medium', heroSegments: 120, shadows: true, shadowMap: 1536, dust: 110, maxDpr: 1.5, anisotropy: 4 }
  return { tier: 'large', heroSegments: 160, shadows: true, shadowMap: 2048, dust: 160, maxDpr: 1.75, anisotropy: 8 }
}
