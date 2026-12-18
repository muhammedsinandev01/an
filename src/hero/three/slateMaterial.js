import { Color, MeshDepthMaterial, MeshStandardMaterial, RepeatWrapping, RGBADepthPacking, SRGBColorSpace, TextureLoader, Vector2 } from 'three'

/* Paver colours sampled from the client's project photos */
export const TONES = {
  charcoal: '#41464a',
  grey: '#7c8082',
  red: '#ad3523',
  white: '#cfcdc6',
}

export const tone = (name) => new Color().setStyle(TONES[name], SRGBColorSpace)

export async function loadSlate(base, anisotropy = 4) {
  const loader = new TextureLoader()
  const [normal, arm, height] = await Promise.all(
    ['slate_n.webp', 'slate_arm.webp', 'slate_h.webp'].map((f) => loader.loadAsync(`${base}tex/${f}`)),
  )
  for (const t of [normal, arm]) {
    t.wrapS = t.wrapT = RepeatWrapping
    t.anisotropy = anisotropy
  }
  return { normal, arm, heightImage: height.image }
}

/*
 * Instances fly in on the GPU. Per-instance data:
 *   aFly  = start offset xyz + delay (0..0.7)
 *   aSpin = start rotation xyz + group (0 = assembly, 1 = spread)
 *   aOff  = texture offset, so no two blocks share a face
 */
const FLY_HEAD = /* glsl */ `
  attribute vec4 aFly; attribute vec4 aSpin; attribute vec2 aOff;
  uniform float uAssemble; uniform float uSpread;
  mat3 flyRot(vec3 r){
    vec3 s=sin(r), c=cos(r);
    return mat3(c.y*c.z, c.y*s.z, -s.y,
                s.x*s.y*c.z-c.x*s.z, s.x*s.y*s.z+c.x*c.z, s.x*c.y,
                c.x*s.y*c.z+s.x*s.z, c.x*s.y*s.z-s.x*c.z, c.x*c.y);
  }
  float flyT(){ float p = aSpin.w < .5 ? uAssemble : uSpread; return clamp((p - aFly.w)/.3, 0., 1.); }
  float easeIO(float t){ return t*t*t*(t*(t*6.-15.)+10.); }
`
const FLY_NORMAL = /* glsl */ `
  float ft = flyT(); float glide = easeIO(clamp(ft/.74,0.,1.)); float seat = easeIO(clamp((ft-.66)/.34,0.,1.));
  mat3 fr = flyRot(aSpin.xyz*(1.-glide));
  objectNormal = fr*objectNormal;
`
const FLY_POS = /* glsl */ `
  transformed = fr*(transformed - vec3(0.,.135,0.)) + vec3(0.,.135,0.);
  transformed += vec3(aFly.x*(1.-glide), aFly.y*(1.-glide) + .34*(1.-seat), aFly.z*(1.-glide));
  transformed *= step(.0001, ft);
`

export function createSlateMaterial({ normal, arm }, { color = '#ffffff', instanced = false, uniforms, detail = 0.26, roughness = 1 } = {}) {
  const m = new MeshStandardMaterial({
    color: new Color().setStyle(color, SRGBColorSpace),
    normalMap: normal,
    normalScale: new Vector2(0.52, 0.52),
    roughnessMap: arm,
    roughness,
    metalness: 0,
  })
  m.onBeforeCompile = (s) => {
    if (instanced) Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float aAo; attribute float aSide; varying float vAo; varying float vSide;\n${instanced ? FLY_HEAD : ''}`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>\nvAo=aAo; vSide=aSide;\n${instanced ? 'vNormalMapUv += aOff; vRoughnessMapUv += aOff;' : ''}`)
    if (instanced)
      s.vertexShader = s.vertexShader
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${FLY_NORMAL}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${FLY_POS}`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vAo; varying float vSide;')
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
        vec3 arm = texture2D(roughnessMap, vRoughnessMapUv).rgb;
        vec3 arm2 = texture2D(roughnessMap, vRoughnessMapUv*3.7).rgb;
        float face = arm.r*1.18*mix(1., arm.b, .85)*mix(.9,1.1,arm2.r);
        // The cast body is coarser and paler than the pigmented slate face
        float core = mix(.72, 1.16, arm2.r)*mix(.8,1.,arm.r);
        diffuseColor.rgb = mix(diffuseColor.rgb*face, mix(diffuseColor.rgb, vec3(.185,.188,.19), .6)*core, vSide)*vAo;`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `
        vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz*2.-1.;
        vec3 fineN = texture2D(normalMap, vNormalMapUv*3.7).xyz*2.-1.;
        float flat1 = mix(1.,.3,vSide)*smoothstep(.8,.97,vAo+vSide);
        mapN.xy = mapN.xy*normalScale*flat1 + fineN.xy*flat1*${detail.toFixed(2)};
        normal = normalize(tbn*mapN);`,
      )
  }
  m.customProgramCacheKey = () => `slate-${instanced}-${detail}`
  return m
}

export function createFlyDepthMaterial(uniforms) {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${FLY_HEAD}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 objectNormal=vec3(0.);\n${FLY_NORMAL}${FLY_POS}`)
  }
  m.customProgramCacheKey = () => 'slate-depth'
  return m
}
