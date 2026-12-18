import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hero } from './heroState'

gsap.registerPlugin(ScrollTrigger)

/*
 * The master timeline is 100 units long and scrubbed by scroll.
 *   0-14   the product      26-48  precision
 *   50-69  the interlock    69-87  the transformation    87-100  brand
 */
export const SCENES = [
  { id: 'product', at: 0.02, name: 'The block' },
  { id: 'precision', at: 0.31, name: 'Precision' },
  { id: 'interlock', at: 0.63, name: 'The interlock' },
  { id: 'transformation', at: 0.82, name: 'The yard' },
  { id: 'brand', at: 0.985, name: 'AN Industries' },
]

// Portrait screens keep the same shot but step back and recentre
const shot = (portrait, land, port) => (portrait ? { ...land, ...port } : land)

export function buildHeroTimeline({ root, portrait }) {
  const q = gsap.utils.selector(root)
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } })
  const cam = (at, duration, land, port, ease) => tl.to(hero.cam, { ...shot(portrait, land, port), duration, ease: ease ?? 'power2.inOut' }, at)

  const linesIn = (sel, at, d = 4) => {
    tl.set(q(sel), { autoAlpha: 1 }, at)
    tl.fromTo(q(`${sel} .ln > span`), { yPercent: 108 }, { yPercent: 0, duration: d, stagger: 0.7, ease: 'power3.out' }, at)
    tl.fromTo(q(`${sel} .soft`), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: d, stagger: 0.5, ease: 'power2.out' }, at + 1.2)
  }
  const linesOut = (sel, at, d = 2.6) => {
    tl.to(q(`${sel} .ln > span`), { yPercent: -108, duration: d, stagger: 0.25, ease: 'power2.in' }, at)
    tl.to(q(`${sel} .soft`), { autoAlpha: 0, duration: d * 0.7, ease: 'power1.in' }, at)
    tl.set(q(sel), { autoAlpha: 0 }, at + d + 1)
  }

  // Opening shot
  Object.assign(hero, { assemble: 0, spread: 0, build: 0, day: 0, dusk: 0, ground: 0, ambient: 1 })
  Object.assign(hero.cam, shot(portrait, { x: 0, y: 1.95, z: 4.35, tx: 0, ty: 1.06, tz: 0, fov: 26, sx: 0, sy: 0.125 }, { z: 6.6, y: 2.2, sy: 0.15, fov: 27 }))
  Object.assign(hero.paver, { y: 0.92, rx: 0.66, ry: -0.62, rz: 0.1 })
  Object.assign(hero.light, { x: -3.4, y: 2.5, z: 0.7, i: 6.4 })
  Object.keys(hero.ann).forEach((k) => (hero.ann[k] = 0))

  // SCENE 1 - the product turns slowly; headline leaves
  tl.to(hero.paver, { ry: -0.16, rx: 0.58, duration: 15, ease: 'none' }, 0)
  linesOut('[data-scene=product]', 8.5)
  tl.to(q('.hero__cue'), { autoAlpha: 0, duration: 2 }, 2)

  // SCENE 2 - precision: macro across the face, then the measured view
  cam(11, 13, { x: -0.95, y: 2.75, z: 2.35, tx: 0, ty: 1.02, tz: 0, fov: 27, sx: 0.23, sy: -0.02 }, { x: -1.1, y: 3.8, z: 4.1, sx: 0, sy: 0.12, fov: 29 })
  tl.to(hero.paver, { ry: 0.12, rx: 0.2, rz: 0, duration: 13 }, 13)
  tl.to(hero.light, { x: -3.9, y: 2.2, z: -0.4, i: 6.2, duration: 12 }, 12)
  linesIn('[data-scene=precision]', 21)
  tl.to(hero.ann, { face: 1, duration: 3, ease: 'none' }, 24)
  tl.to(hero.ann, { joint: 1, duration: 3, ease: 'none' }, 26)
  tl.to(hero.ann, { edge: 1, duration: 3, ease: 'none' }, 28)
  tl.to(hero.ann, { face: 0, joint: 0, edge: 0, duration: 2, ease: 'none' }, 34.5)
  cam(34, 8, { x: 2.3, y: 2.95, z: 3.9, tx: 0, ty: 1.02, tz: 0, fov: 27, sx: 0.235, sy: 0.01 }, { x: 2.7, y: 3.5, z: 5.4, sx: 0, sy: 0.17, fov: 29 })
  tl.to(hero.paver, { ry: 0, rx: 0.1, duration: 8 }, 34)
  tl.to(hero.light, { x: -3, y: 2.9, z: 2.1, i: 4.8, duration: 8 }, 34)
  tl.to(hero.ann, { dims: 1, duration: 5, ease: 'power1.inOut' }, 39)
  tl.to(hero.ann, { body: 1, duration: 3, ease: 'none' }, 42)
  tl.to(hero.ann, { dims: 0, body: 0, duration: 2.5, ease: 'none' }, 48)
  linesOut('[data-scene=precision]', 47.5)

  // SCENE 3 - the block is set down and its neighbours lock in around it
  tl.to(hero, { ground: 1, ambient: 0, duration: 6, ease: 'power2.inOut' }, 48)
  tl.to(hero.paver, { y: 0, rx: 0, ry: 0, rz: 0, duration: 6, ease: 'power2.in' }, 48)
  cam(47, 10, { x: 2.1, y: 5.6, z: 6.9, tx: 0.2, ty: 0, tz: 0.1, fov: 30, sx: 0.19, sy: 0 }, { x: 1.6, y: 7.6, z: 8.2, sx: 0, sy: 0.13, fov: 31 })
  tl.to(hero.light, { x: -4.4, y: 4.6, z: 1.1, i: 4, duration: 10 }, 48)
  tl.to(hero, { assemble: 1, duration: 19, ease: 'none' }, 51)
  linesIn('[data-scene=interlock]', 55)
  cam(57, 13, { x: -2.4, y: 7.2, z: 6, tx: 0.35, tz: 0.2 }, { x: -1.9, y: 9, z: 7.2 }, 'none')
  linesOut('[data-scene=interlock]', 69)

  // SCENE 4 - daylight, the yard is laid, the house rises
  tl.to(hero, { spread: 1, duration: 17, ease: 'none' }, 69)
  tl.to(hero, { day: 1, duration: 11, ease: 'power1.inOut' }, 69.5)
  cam(69.5, 15, { x: -35, y: 43, z: 60, tx: 1, ty: 2.5, tz: -5, fov: 30, sx: 0.23, sy: -0.02 }, { x: -40, y: 72, z: 94, tx: -1, ty: 0, tz: -5, sx: 0, sy: 0.15, fov: 33 }, 'power2.inOut')
  tl.to(hero, { build: 1, duration: 13, ease: 'none' }, 73)
  linesIn('[data-scene=transformation]', 76.5)
  tl.fromTo(q('.hero__wash'), { autoAlpha: 0 }, { autoAlpha: 0.8, duration: 6, ease: 'none' }, 53)
  tl.to(q('.hero__wash'), { autoAlpha: 1, duration: 5, ease: 'none' }, 71)
  linesOut('[data-scene=transformation]', 85.5)

  // SCENE 5 - dusk, brand reveal
  cam(84.5, 15.5, { x: 38, y: 47, z: 55, tx: 0.5, ty: 2.5, tz: -5, fov: 30, sx: 0.2, sy: -0.02 }, { x: 44, y: 84, z: 92, tx: 1, ty: 0, tz: -5, sx: 0, sy: 0.23, fov: 33 }, 'power2.inOut')
  tl.to(hero, { dusk: 1, duration: 10, ease: 'power1.inOut' }, 86)
  tl.to(q('.hero__dusk'), { autoAlpha: 1, duration: 8, ease: 'none' }, 87)
  linesIn('[data-scene=brand]', 90.5, 5)
  tl.to({}, { duration: 1 }, 99)
  return tl
}

/* Scroll position controls the complete timeline */
export function bindScroll({ root, portrait, onProgress }) {
  const tl = buildHeroTimeline({ root, portrait })
  const st = ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.9,
    animation: tl,
    onUpdate: (s) => onProgress?.(s.progress),
  })
  return { tl, st, kill: () => { st.kill(); tl.kill() } }
}
