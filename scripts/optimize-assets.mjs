/**
 * AN Industries — asset pipeline
 *
 * Converts the raw company assets (downloaded from the Google Drive folder into
 * `_drive_raw/`) into optimised, web-ready files under `public/assets/`.
 *
 *   npm run optimize:assets
 *
 * - Photos      -> AVIF + WebP at responsive widths
 * - Videos      -> muted H.264 MP4 (540x960, faststart) + poster stills
 * - Video stills-> portrait project images + square pattern crops ("designs")
 * - Logo        -> WebP/PNG at 1x/2x + favicons + OG image
 *
 * Every output is derived from a real company asset. Nothing is generated.
 */
import sharp from 'sharp';
import ffmpegPath from 'ffmpeg-static';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const RAW = path.join(ROOT, '_drive_raw');
const OUT = path.join(ROOT, 'public', 'assets');
const TMP = path.join(ROOT, 'node_modules', '.cache', 'an-frames');

const FORCE = process.argv.includes('--force');
const mk = (d) => fs.mkdirSync(d, { recursive: true });
['logo', 'projects', 'sites', 'designs', 'videos', 'og'].forEach((d) => mk(path.join(OUT, d)));
mk(TMP);

const ff = (args) => execFileSync(ffmpegPath, ['-v', 'error', '-y', ...args], { stdio: 'inherit' });

/** Write AVIF + WebP variants at the given widths (never upscaled). */
async function responsive(input, outDir, name, widths, { quality = 72 } = {}) {
  const meta = await sharp(input).metadata();
  const usable = [...new Set(widths.map((w) => Math.min(w, meta.width)))];
  for (const w of usable) {
    if (!FORCE && fs.existsSync(path.join(outDir, `${name}-${w}.avif`))) continue;
    const base = sharp(input).rotate().resize({ width: w, withoutEnlargement: true });
    await base.clone().webp({ quality, effort: 5 }).toFile(path.join(outDir, `${name}-${w}.webp`));
    await base.clone().avif({ quality: quality - 22, effort: 4 }).toFile(path.join(outDir, `${name}-${w}.avif`));
  }
  const h = Math.round((meta.height / meta.width) * usable[usable.length - 1]);
  return { name, widths: usable, w: usable[usable.length - 1], h };
}

/* ------------------------------------------------------------------ */
/* 1. Logo                                                             */
/* ------------------------------------------------------------------ */
const logoSrc = path.join(RAW, 'logo', 'AN-Industries-Logo-Transparent.png');
// Trim transparent padding so the mark sits tightly in the nav.
const logoTrim = await sharp(logoSrc).trim({ threshold: 1 }).png().toBuffer();
await sharp(logoTrim).webp({ quality: 95, lossless: true }).toFile(path.join(OUT, 'logo', 'an-industries-logo.webp'));
await sharp(logoTrim).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'logo', 'an-industries-logo.png'));
// White version for dark backgrounds (same artwork, recoloured).
await sharp(logoTrim).tint('#ffffff').modulate({ brightness: 3 }).png().toFile(path.join(OUT, 'logo', 'an-industries-logo-light.png'));
// Favicons on an off-white tile so the crimson mark reads at 16px.
for (const s of [32, 180, 192, 512]) {
  const pad = Math.round(s * 0.12);
  const mark = await sharp(logoTrim).resize(s - pad * 2, s - pad * 2, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  await sharp({ create: { width: s, height: s, channels: 4, background: '#F7F6F2' } })
    .composite([{ input: mark, left: pad, top: pad }])
    .png()
    .toFile(path.join(ROOT, 'public', s === 32 ? 'favicon-32.png' : s === 180 ? 'apple-touch-icon.png' : `icon-${s}.png`));
}
console.log('✓ logo');

/* ------------------------------------------------------------------ */
/* 2. Project photographs (two residences, from the IMAGES folder)    */
/*    img16 & img18 are duplicates of img08 and are skipped.          */
/* ------------------------------------------------------------------ */
const photos = {
  // Residence with brick-finish walls (professional photo set)
  'residence-brick-exterior': 'img08.jpg',
  'residence-brick-courtyard': 'img15.jpg',
  'residence-brick-living': 'img19.jpg',
  'residence-brick-sitout': 'img17.jpg',
  'residence-brick-lounge': 'img13.jpg',
  'residence-brick-dining': 'img14.jpg',
  'residence-brick-shutters': 'img20.jpg',
  'residence-brick-stair': 'img21.jpg',
  'residence-brick-wall': 'img10.jpg',
  // Residence with stone-clad pillars
  'residence-stone-front': 'img02.jpg',
  'residence-stone-elevation': 'img12.jpg',
  'residence-stone-gate': 'img03.jpg',
  'residence-stone-entrance': 'img11.jpg',
  'residence-stone-courtyard': 'img09.jpg',
  'residence-stone-nadumuttam': 'img01.jpg',
  'residence-stone-ceiling': 'img06.jpg',
  'residence-stone-hall': 'img07.jpg',
  'residence-stone-kitchen': 'img04.jpg',
  'residence-stone-kitchen-2': 'img05.jpg',
};
const photoManifest = {};
for (const [name, file] of Object.entries(photos)) {
  photoManifest[name] = await responsive(path.join(RAW, 'images', file), path.join(OUT, 'projects'), name, [640, 1080, 1600]);
}
console.log('✓ project photos', Object.keys(photoManifest).length);

/* ------------------------------------------------------------------ */
/* 3. Videos -> web MP4 + stills                                       */
/* ------------------------------------------------------------------ */
const videos = {
  'driveway-charcoal': { file: 'vid6.mp4', poster: 11, stills: [2, 11] },
  'kwa-kuttimoodu-zigzag': { file: 'vid7.mp4', poster: 15, stills: [1, 6, 15, 21] },
  'commercial-red-white': { file: 'vid5.mp4', poster: 21, stills: [14, 21, 27, 31] },
  'grass-joint-slabs': { file: 'vid4.mp4', poster: 6, stills: [6, 16] },
  'temple-courtyard': { file: 'vid3.mp4', poster: 15, stills: [3, 15] },
  'stone-finish-polishing': { file: 'vid1.mp4', poster: 15, stills: [0, 15] },
  'canopy-chequer': { file: 'vid2.mp4', poster: 0, stills: [0, 3, 9] },
  'courtyard-red-roof': { file: 'vid8.mp4', poster: 0, stills: [0, 3] },
};
const videoManifest = {};
for (const [name, v] of Object.entries(videos)) {
  const src = path.join(RAW, 'videos', v.file);
  const out = path.join(OUT, 'videos', `${name}.mp4`);
  if (!fs.existsSync(out)) {
    // Muted (reels may carry licensed music), 540x960, ~1.2 Mbps, web-optimised.
    ff(['-i', src, '-an', '-vf', 'scale=540:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '29',
      '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  }
  const stills = [];
  for (const t of v.stills) {
    const png = path.join(TMP, `${name}-${t}.png`);
    if (!fs.existsSync(png)) ff(['-ss', String(t), '-i', src, '-frames:v', '1', png]);
    const id = `${name}-${t}`;
    stills.push(await responsive(png, path.join(OUT, 'sites'), id, [480, 720], { quality: 74 }));
  }
  const posterPng = path.join(TMP, `${name}-${v.poster}.png`);
  if (!fs.existsSync(posterPng)) ff(['-ss', String(v.poster), '-i', src, '-frames:v', '1', posterPng]);
  await sharp(posterPng).resize({ width: 540 }).jpeg({ quality: 70, mozjpeg: true }).toFile(path.join(OUT, 'videos', `${name}-poster.jpg`));
  videoManifest[name] = { video: `/assets/videos/${name}.mp4`, poster: `/assets/videos/${name}-poster.jpg`, stills };
}
console.log('✓ videos');

// Hero loop: 7 s of the finished charcoal driveway (walk-through).
const heroLoop = path.join(OUT, 'videos', 'hero-loop.mp4');
if (!fs.existsSync(heroLoop)) {
  ff(['-ss', '3.2', '-t', '7', '-i', path.join(RAW, 'videos', 'vid6.mp4'), '-an', '-vf', 'scale=540:-2',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', heroLoop]);
}

/* ------------------------------------------------------------------ */
/* 4. Pattern crops ("Our designs") — square crops of the laid surface */
/*    from real site footage. Region as fractions of the frame:         */
/*    x/y = top-left (of width/height), s = side (of width)             */
/* ------------------------------------------------------------------ */
const designCrops = {
  'stone-finish-rectangle-charcoal': { still: 'stone-finish-polishing-15', x: 0.2, y: 0.56, s: 0.6 },
  'zigzag-grey-charcoal-band': { still: 'kwa-kuttimoodu-zigzag-6', x: 0.2, y: 0.56, s: 0.6 },
  'zigzag-grey': { still: 'kwa-kuttimoodu-zigzag-21', x: 0.2, y: 0.56, s: 0.6 },
  'rectangle-charcoal-red-white': { still: 'commercial-red-white-31', x: 0.2, y: 0.56, s: 0.6 },
  'rectangle-grey-red-accent': { still: 'temple-courtyard-3', x: 0.2, y: 0.56, s: 0.6 },
  'square-slab-grass-joint': { still: 'grass-joint-slabs-16', x: 0.2, y: 0.56, s: 0.6 },
  'chequer-black-white': { still: 'canopy-chequer-0', x: 0.2, y: 0.56, s: 0.6 },
  'square-grey-white': { still: 'canopy-chequer-3', x: 0.2, y: 0.56, s: 0.6 },
  'rectangle-charcoal-driveway': { still: 'driveway-charcoal-11', x: 0.2, y: 0.56, s: 0.6 },
};
const designManifest = {};
for (const [name, c] of Object.entries(designCrops)) {
  const [vid, t] = [c.still.slice(0, c.still.lastIndexOf('-')), c.still.slice(c.still.lastIndexOf('-') + 1)];
  const png = path.join(TMP, `${vid}-${t}.png`);
  const { width: fw, height: fh } = await sharp(png).metadata();
  const side = Math.round(fw * c.s);
  const buf = await sharp(png)
    .extract({ left: Math.round(fw * c.x), top: Math.min(Math.round(fh * c.y), fh - side), width: side, height: side })
    .resize(600, 600)
    .toBuffer();
  const tmp = path.join(TMP, `design-${name}.png`);
  await sharp(buf).png().toFile(tmp);
  designManifest[name] = await responsive(tmp, path.join(OUT, 'designs'), name, [400, 600], { quality: 76 });
}
console.log('✓ design crops');

/* ------------------------------------------------------------------ */
/* 5. Open Graph image (1200x630) from real site stills + logo         */
/* ------------------------------------------------------------------ */
{
  const a = await sharp(path.join(TMP, 'driveway-charcoal-11.png')).resize(400, 630, { fit: 'cover' }).toBuffer();
  const b = await sharp(path.join(TMP, 'kwa-kuttimoodu-zigzag-15.png')).resize(400, 630, { fit: 'cover' }).toBuffer();
  const c = await sharp(path.join(TMP, 'commercial-red-white-21.png')).resize(400, 630, { fit: 'cover' }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#171A18' } })
    .composite([{ input: a, left: 0, top: 0 }, { input: b, left: 400, top: 0 }, { input: c, left: 800, top: 0 }])
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(path.join(OUT, 'og', 'og-image.jpg'));
}
console.log('✓ og image');

fs.writeFileSync(
  path.join(ROOT, 'src', 'data', 'assets.generated.json'),
  JSON.stringify({ photos: photoManifest, videos: videoManifest, designs: designManifest }, null, 2),
);
console.log('✓ manifest -> src/data/assets.generated.json');
