/*
 * One mutable object drives the whole hero. GSAP writes to it from scroll
 * position; the 3D components read it each frame. React never re-renders.
 */
export const hero = {
  assemble: 0, // first cluster locks together, 0..1
  spread: 0, // the rest of the yard is laid, 0..1
  build: 0, // architectural model rises, 0..1
  day: 0, // dark studio -> daylight
  dusk: 0, // daylight -> dusk
  ground: 0, // hero block: floating -> seated
  ambient: 1, // idle float, pointer tilt and dust
  cam: { x: 0, y: 1.95, z: 4.35, tx: 0, ty: 1.06, tz: 0, fov: 26, sx: 0, sy: 0.125 },
  paver: { y: 0.92, rx: 0.66, ry: -0.62, rz: 0.1 },
  light: { x: -3.2, y: 2.5, z: 0.4, i: 5.2 },
  ann: { face: 0, joint: 0, edge: 0, body: 0, dims: 0 },
  pointer: { x: 0, y: 0 },
}
