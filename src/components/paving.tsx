/**
 * Paver geometry — the site's visual language is drawn from the laying patterns
 * AN Industries actually lays (rectangular running bond, zig-zag, square slab with
 * grass joints, stepped three-tone). Shapes are illustrations, not exact moulds.
 */
import { m, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

export type PatternId = 'rectangular' | 'zigzag' | 'square' | 'stepped';
export type ColourId = 'charcoal' | 'grey' | 'lightgrey' | 'white' | 'red';
export type AccentId = 'none' | 'red' | 'white' | 'band';

export const PAVER_COLOURS: Record<ColourId, { hex: string; label: string }> = {
  charcoal: { hex: '#3b3c3f', label: 'Charcoal' },
  grey: { hex: '#8e8d89', label: 'Grey' },
  lightgrey: { hex: '#b9b6ae', label: 'Light grey' },
  white: { hex: '#e4e2dc', label: 'White' },
  red: { hex: '#a8352c', label: 'Red' },
};

export interface Recipe {
  pattern: PatternId;
  base: ColourId;
  accent: AccentId;
}

export interface Cell {
  d: string;
  fill: string;
  row: number;
  col: number;
}

const U = 20; // one unit; a standard block is 2U × U

/* deterministic per-block shade so the field looks like real concrete, not a flat fill */
function hash(a: number, b: number) {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + c * amt)));
  const r = f(n >> 16),
    g = f((n >> 8) & 255),
    b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function rectPath(x: number, y: number, w: number, h: number) {
  return `M${x} ${y}h${w}v${h}h${-w}z`;
}

/** Zig-zag block: 2U long, straight short ends, toothed long sides that interlock row to row. */
function zigzagPath(x: number, y: number) {
  const L = 2 * U,
    H = U,
    a = 3.2,
    step = U / 4; // 4 teeth along the length
  let d = `M${x} ${y}`;
  for (let i = 1; i <= 8; i++) d += `L${x + i * step} ${i % 2 ? y - a : y}`;
  d += `L${x + L} ${y + H}`;
  for (let i = 7; i >= 0; i--) d += `L${x + i * step} ${i % 2 ? y + H - a : y + H}`;
  return d + 'Z';
}

function colourFor(recipe: Recipe, row: number, col: number, rows: number): string {
  const base = PAVER_COLOURS[recipe.base].hex;
  if (recipe.pattern === 'stepped') {
    const tones = [PAVER_COLOURS.white.hex, PAVER_COLOURS.grey.hex, PAVER_COLOURS.charcoal.hex];
    return tones[(((Math.floor((col * 2 + row) / 3) % 3) + 3) % 3)];
  }
  if (recipe.pattern === 'square') return base;
  switch (recipe.accent) {
    case 'red':
    case 'white':
      return row % 4 === 2 && ((col % 3) + 3) % 3 === 0 ? PAVER_COLOURS[recipe.accent].hex : base;
    case 'band': {
      const bandRow = Math.floor(rows / 2);
      const band = recipe.base === 'charcoal' ? PAVER_COLOURS.lightgrey.hex : PAVER_COLOURS.charcoal.hex;
      return row === bandRow || row === bandRow - 1 ? band : base;
    }
    default:
      return base;
  }
}

/** Lays out a field of `cols` block-lengths × `rows` courses. */
export function layField(recipe: Recipe, cols: number, rows: number) {
  const cells: Cell[] = [];
  const width = cols * 2 * U;

  if (recipe.pattern === 'square') {
    const S = 2 * U,
      gap = 3;
    const srows = Math.ceil(rows / 2);
    for (let r = 0; r < srows; r++)
      for (let c = 0; c < cols; c++)
        cells.push({
          d: rectPath(c * S + gap / 2, r * S + gap / 2, S - gap, S - gap),
          fill: shade(colourFor(recipe, r, c, srows), (hash(r, c) - 0.5) * 0.12),
          row: r * 2,
          col: c,
        });
    return { cells, width, height: srows * S, grass: true };
  }

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 ? U : 0;
    for (let c = -1; c <= cols; c++) {
      const x = c * 2 * U + offset;
      if (x + 2 * U <= 0 || x >= width) continue;
      const y = r * U;
      cells.push({
        d: recipe.pattern === 'zigzag' ? zigzagPath(x, y) : rectPath(x, y, 2 * U, U),
        fill: shade(colourFor(recipe, r, c, rows), (hash(r, c) - 0.5) * 0.12),
        row: r,
        col: c + 1,
      });
    }
  }
  return { cells, width, height: rows * U, grass: false };
}

/* ───────────── Field (static or animated) ───────────── */
export function PaverField({
  recipe,
  cols,
  rows,
  joint = 'rgba(0,0,0,0.35)',
  animate = false,
  animKey,
  className = '',
  style,
}: {
  recipe: Recipe;
  cols: number;
  rows: number;
  joint?: string;
  /** replay the laying animation whenever animKey changes */
  animate?: boolean;
  animKey?: string;
  className?: string;
  style?: CSSProperties;
}) {
  // Decorative: drawn after hydration so hundreds of paths don't bloat the prerendered HTML.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { cells, width, height, grass } = layField(recipe, cols, rows);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <rect width={width} height={height} fill={grass ? '#5f7d3a' : '#1f2022'} />
      <g key={animKey} stroke={grass ? 'none' : joint} strokeWidth={0.9} strokeLinejoin="round">
        {mounted &&
          cells.map((c, i) => (
          <path
            key={i}
            d={c.d}
            fill={c.fill}
            className={animate ? 'lay' : undefined}
            style={animate ? { animationDelay: `${c.row * 28 + c.col * 14}ms` } : undefined}
          />
          ))}
      </g>
    </svg>
  );
}

/* ───────────── Band divider that drifts with scroll ───────────── */
export function PaverBand({
  recipe,
  rows = 3,
  className = '',
  reverse = false,
}: {
  recipe: Recipe;
  rows?: number;
  className?: string;
  reverse?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], reverse ? ['-8%', '0%'] : ['0%', '-8%']);
  return (
    <div ref={ref} aria-hidden="true" className={`overflow-hidden ${className}`}>
      <m.div style={{ x }} className="h-full w-[112%]">
        <PaverField recipe={recipe} cols={48} rows={rows} className="block h-full w-full" />
      </m.div>
    </div>
  );
}

/* ───────────── Hero: pavers laid over bare ground, revealing the photo ───────────── */
export function LayingReveal({ cols = 8, rows = 20, ground = '#e6e3dc' }: { cols?: number; rows?: number; ground?: string }) {
  const width = cols * 2 * U;
  const height = rows * U;
  const cells: { d: string; delay: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 ? U : 0;
    for (let c = -1; c <= cols; c++) {
      const x = c * 2 * U + offset;
      if (x + 2 * U <= 0 || x >= width) continue;
      // laid from the bottom course upward, left to right — as on site
      const delay = 150 + (rows - 1 - r) * 55 + (c + 1) * 18;
      cells.push({ d: rectPath(x - 0.3, r * U - 0.3, 2 * U + 0.6, U + 0.6), delay });
    }
  }
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {cells.map((c, i) => (
        <path key={i} d={c.d} fill={ground} className="unlay" style={{ animationDelay: `${c.delay}ms` }} />
      ))}
    </svg>
  );
}
