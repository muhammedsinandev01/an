/**
 * AN Industries — asset pipeline
 *
 * Converts the raw company assets (downloaded from the Google Drive folder into
 * `_drive_raw/`) into optimised, web-ready files under `public/assets/`.
 *
 *   npm run optimize:assets
 *
 * - Photos      -> AVIF + WebP at responsive widths
 * - Videos      -> source H.264 stream copied untouched (720x1280), muted, faststart + posters
 * - Video stills-> sharpest frame per shot -> portrait images + square pattern crops ("designs")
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
async function responsive(input, outDir, name, widths, { quality = 82 } = {}) {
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
  photoManifest[name] = await responsive(path.join(RAW, 'images', file), path.join(OUT, 'projects'), name, [640, 1080, 1600, 2048]);
}
console.log('✓ project photos', Object.keys(photoManifest).length);

/* ------------------------------------------------------------------ */
/* 3. Videos -> web MP4 + stills                                       */
/*    Every source is a 720x1280 phone reel. vid7 (360x640, ~0.5 Mbps) */
/*    is too soft for the site and is not used.                         */
/*    Each still is the sharpest frame inside a time window, so we never */
/*    publish a motion-blurred frame.                                   */
/* ------------------------------------------------------------------ */

/** Laplacian variance of a frame (greyscale, 720 wide): higher = sharper. */
async function sharpness(file) {
  const { data } = await sharp(file).resize({ width: 720 }).greyscale()
    .convolve({ width: 3, height: 3, kernel: [0, 1, 0, 1, -4, 1, 0, 1, 0] })
    .raw().toBuffer({ resolveWithObject: true });
  let sum = 0, sq = 0;
  for (const v of data) { sum += v; sq += v * v; }
  return sq / data.length - (sum / data.length) ** 2;
}

/** Sharpest frame of `src` between a and b seconds (sampled at 10 fps). Returns { png, t }. */
async function sharpestFrame(src, id, [a, b]) {
  const best = path.join(TMP, `${id}@${a}-${b}.png`);
  const meta = `${best}.t`;
  if (fs.existsSync(best) && fs.existsSync(meta) && !FORCE) return { png: best, t: Number(fs.readFileSync(meta, 'utf8')) };
  const dir = path.join(TMP, `scan-${id}`);
  fs.rmSync(dir, { recursive: true, force: true });
  mk(dir);
  ff(['-ss', String(a), '-t', String(b - a), '-i', src, '-vf', 'fps=10', path.join(dir, 'f%03d.png')]);
  let top = { score: -1, file: '' };
  for (const f of fs.readdirSync(dir)) {
    const score = await sharpness(path.join(dir, f));
    if (score > top.score) top = { score, file: path.join(dir, f) };
  }
  const t = +(a + (parseInt(path.basename(top.file).slice(1), 10) - 1) / 10).toFixed(2);
  fs.copyFileSync(top.file, best);
  fs.writeFileSync(meta, String(t));
  fs.rmSync(dir, { recursive: true, force: true });
  return { png: best, t };
}

// stills: [from, to] windows in seconds; poster = index of the still used as the video poster.
const videos = {
  'driveway-charcoal': { file: 'vid6.mp4', poster: 1, stills: [[0, 2.5], [4, 5.4]] },
  'commercial-red-white': { file: 'vid5.mp4', poster: 1, stills: [[8, 9], [19.5, 21.5], [23, 24.5], [26, 27]] },
  'grass-joint-slabs': { file: 'vid4.mp4', poster: 0, stills: [[11, 12.5], [14, 15.5]] },
  'temple-courtyard': { file: 'vid3.mp4', poster: 1, stills: [[4, 7], [0, 1]] },
  'stone-finish-polishing': { file: 'vid1.mp4', poster: 1, stills: [[6, 7], [16, 18], [18.5, 22]] },
  'canopy-chequer': { file: 'vid2.mp4', poster: 0, stills: [[0, 3.5], [12.5, 14]] },
  'courtyard-red-roof': { file: 'vid8.mp4', poster: 0, stills: [[6, 7.5], [5, 6]] },
};

// Re-encode (only where a clip must be trimmed): source resolution, visually clean CRF, muted.
const encode = (args, out, crf) =>
  ff([...args, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-profile:v', 'high',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);

const videoManifest = {};
const stillPng = {};
const stillTime = {};
for (const [name, v] of Object.entries(videos)) {
  const src = path.join(RAW, 'videos', v.file);
  const out = path.join(OUT, 'videos', `${name}.mp4`);
  // The reels are already clean 720p H.264 (2.5–3.8 Mbps): copy the picture untouched (no generational
  // loss, smaller than any re-encode of equal quality), drop the audio, move the index up front.
  if (FORCE || !fs.existsSync(out)) ff(['-i', src, '-an', '-c:v', 'copy', '-movflags', '+faststart', out]);
  const stills = [];
  for (const [i, win] of v.stills.entries()) {
    const { png, t } = await sharpestFrame(src, name, win);
    stillPng[`${name}-${i}`] = png;
    stillTime[`${name}-${i}`] = t;
    stills.push(await responsive(png, path.join(OUT, 'sites'), `${name}-${i}`, [480, 720]));
  }
  await sharp(stillPng[`${name}-${v.poster}`]).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT, 'videos', `${name}-poster.jpg`));
  videoManifest[name] = { video: `/assets/videos/${name}.mp4`, poster: `/assets/videos/${name}-poster.jpg`, stills };
}
console.log('✓ videos');

// Hero loop: 7 s of the finished charcoal driveway, starting on the exact frame of the hero still
// so the still -> video crossfade is seamless (ends before the reel's closing card at ~12.5 s).
const heroLoop = path.join(OUT, 'videos', 'hero-loop.mp4');
if (FORCE || !fs.existsSync(heroLoop)) {
  encode(['-ss', String(stillTime['driveway-charcoal-1']), '-t', '7', '-i', path.join(RAW, 'videos', 'vid6.mp4')], heroLoop, 22);
}

/* ------------------------------------------------------------------ */
/* 4. Pattern crops ("Our designs") — square crops of the laid surface */
/*    from the sharpest site frames, at native resolution (never        */
/*    upscaled). Region as fractions of the frame: x/y = top-left,      */
/*    s = side (of width). Crops stop above the reel watermark.         */
/* ------------------------------------------------------------------ */
const designCrops = {
  'rectangle-charcoal-driveway': { still: 'driveway-charcoal-1', x: 0.15, y: 0.5, s: 0.7 },
  'rectangle-charcoal-red-white': { still: 'commercial-red-white-2', x: 0.15, y: 0.5, s: 0.7 },
  'square-slab-grass-joint': { still: 'grass-joint-slabs-1', x: 0.15, y: 0.5, s: 0.7 },
  'stone-finish-rectangle-charcoal': { still: 'stone-finish-polishing-2', x: 0.2, y: 0.53, s: 0.6 },
  // Below the reel's caption text.
  'chequer-black-white': { still: 'canopy-chequer-0', x: 0.2, y: 0.58, s: 0.55 },
  'rectangle-grey-red-accent': { still: 'temple-courtyard-0', x: 0.15, y: 0.56, s: 0.6 },
};
const designManifest = {};
for (const [name, c] of Object.entries(designCrops)) {
  const png = stillPng[c.still];
  const { width: fw, height: fh } = await sharp(png).metadata();
  const side = Math.round(fw * c.s);
  const top = Math.min(Math.round(fh * c.y), Math.round(fh * 0.865) - side); // watermark starts below ~0.87
  const tmp = path.join(TMP, `design-${name}.png`);
  await sharp(png).extract({ left: Math.round(fw * c.x), top, width: side, height: side }).png().toFile(tmp);
  designManifest[name] = await responsive(tmp, path.join(OUT, 'designs'), name, [400, side]);
}
console.log('✓ design crops');

/* ------------------------------------------------------------------ */
/* 5. Open Graph image (1200x630) from real site stills                */
/* ------------------------------------------------------------------ */
{
  const panel = (id) => sharp(stillPng[id]).resize(400, 630, { fit: 'cover' }).toBuffer();
  const [a, b, c] = await Promise.all([panel('driveway-charcoal-1'), panel('grass-joint-slabs-0'), panel('commercial-red-white-1')]);
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#171A18' } })
    .composite([{ input: a, left: 0, top: 0 }, { input: b, left: 400, top: 0 }, { input: c, left: 800, top: 0 }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(path.join(OUT, 'og', 'og-image.jpg'));
}
console.log('✓ og image');

fs.writeFileSync(
  path.join(ROOT, 'src', 'data', 'assets.generated.json'),
  JSON.stringify({ photos: photoManifest, videos: videoManifest, designs: designManifest }, null, 2),
);
console.log('✓ manifest -> src/data/assets.generated.json');
