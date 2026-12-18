import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Mark } from '../components/Mark';
import { WhatsAppIcon } from '../components/icons';
import { PaverBand } from '../components/paving';
import { Arrow, ButtonLink } from '../components/ui';
import { site } from '../config/site';
import { AnnotationLayer } from '../hero/AnnotationLayer';
import { hasWebGL, pickQuality, prefersReducedMotion } from '../hero/env';
import { hero as heroState } from '../hero/heroState';
import { whatsappUrl } from '../utils/whatsapp';

/*
 * 3D hero: one slate-faced interlock block, scroll-scrubbed through five scenes
 * (the block → its details → the interlock → a laid yard → brand at dusk).
 *
 * SSR/prerender renders the first scene over a still of the block. After hydration the
 * three.js canvas loads lazily; with reduced motion or no WebGL2 the five scenes are shown
 * as stacked stills instead.
 */
const HeroCanvas = lazy(() => import('../hero/HeroCanvas'));
const POSTER = '/assets/hero/hero-';
const isPortrait = () => window.innerWidth / window.innerHeight < 0.9;

const SCENES = [
  { id: 'product', at: 0.02, name: 'The block' },
  { id: 'precision', at: 0.31, name: 'Precision' },
  { id: 'interlock', at: 0.63, name: 'The interlock' },
  { id: 'transformation', at: 0.82, name: 'The yard' },
  { id: 'brand', at: 0.985, name: 'AN Industries' },
] as const;
type SceneId = (typeof SCENES)[number]['id'];

const COPY: Record<Exclude<SceneId, 'product'>, { lines: string[]; text: string }> = {
  precision: {
    lines: ['One block.', 'Three faces.'],
    text: 'A scored T-joint divides each block into one rectangle and two squares. A single piece lays like three.',
  },
  interlock: {
    lines: ['Laid half', 'a step apart.'],
    text: 'Each row starts half a block along from the last, and the pattern locks together as it grows.',
  },
  transformation: {
    lines: ['From one block', 'to the whole yard.'],
    text: 'The same piece carries a courtyard, a car porch and the drive out to the road.',
  },
  brand: {
    lines: ['Strong foundations.', 'Lasting impressions.'],
    text: 'Quality paving solutions designed to transform spaces and withstand time.',
  },
};

/* ───────────── Copy blocks (shared by the live and still versions) ───────────── */
const Lines = ({ lines }: { lines: string[] }) => (
  <>
    {lines.map((l) => (
      <span className="ln" key={l}>
        <span>{l} </span>
      </span>
    ))}
  </>
);

function SceneProduct({ still = false }: { still?: boolean }) {
  return (
    <div className={`scene scene--product${still ? '' : ' is-intro'}`} data-scene="product">
      <h1 id="hero-title" className="display hero-display hero-display--xl">
        <Lines lines={['Interlock Pavers', '& Exterior Tiles']} />
        <span className="ln hero-sub">
          <span>in Thiruvananthapuram</span>
        </span>
      </h1>
      <div className="scene__aside">
        <p className="scene__text soft">
          Explore interlock pavers and exterior tiles for residential and commercial spaces, directly from our
          manufacturing unit in Panavoor.
        </p>
        <div className="soft flex gap-2.5">
          <ButtonLink href="#contact" variant="primary" className="flex-1 px-4 whitespace-nowrap sm:flex-none sm:px-6">
            Get a Quote <Arrow />
          </ButtonLink>
          <ButtonLink
            href={whatsappUrl()}
            variant="outline-light"
            external
            className="glass-dark flex-1 px-4 whitespace-nowrap sm:flex-none sm:px-6"
          >
            <WhatsAppIcon className="size-5 text-[#3ddc84]" /> WhatsApp Us
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

function SceneSide({ id, children }: { id: Exclude<SceneId, 'product'>; children?: ReactNode }) {
  const c = COPY[id];
  return (
    <div className={`scene scene--side scene--${id}`} data-scene={id}>
      {id === 'brand' && (
        <div className="soft flex items-center gap-4 text-white">
          <Mark className="h-14 w-auto text-white sm:h-16" />
          <span className="leading-none">
            <span className="wide block text-xl font-extrabold tracking-[0.04em] sm:text-2xl">AN INDUSTRIES</span>
            <span className="label mt-2 block text-[0.62rem] text-white/60">
              Panavoor{site.established ? ` · Est. ${site.established}` : ''}
            </span>
          </span>
        </div>
      )}
      <p className="display hero-display">
        <Lines lines={c.lines} />
      </p>
      <p className="scene__text soft">{c.text}</p>
      {children}
    </div>
  );
}

const BrandActions = () => (
  <div className="soft flex flex-col gap-3 sm:flex-row">
    <ButtonLink href="#products" variant="primary">
      Explore our products <Arrow />
    </ButtonLink>
    <ButtonLink href="#contact" variant="outline-light" className="glass-dark">
      Get a Quote
    </ButtonLink>
  </div>
);

/* ───────────── Section ───────────── */
type Mode = 'pending' | 'live' | 'static';

export function Hero() {
  const [mode, setMode] = useState<Mode>('pending');
  const fail = useCallback(() => setMode('static'), []);

  useEffect(() => {
    setMode(prefersReducedMotion() || !hasWebGL() ? 'static' : 'live');
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => mq.matches && setMode('static');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  return (
    <section id="top" aria-labelledby="hero-title" className="relative bg-ink">
      {mode === 'static' ? <HeroStatic /> : <HeroLive live={mode === 'live'} onFail={fail} />}
      <PaverBand recipe={{ pattern: 'rectangular', base: 'charcoal', accent: 'red' }} rows={4} className="h-16 bg-ink sm:h-20" />
    </section>
  );
}

function Poster({ id, eager = false, className = '' }: { id: SceneId; eager?: boolean; className?: string }) {
  return (
    <picture className={className}>
      <source media="(max-aspect-ratio: 9/10)" srcSet={`${POSTER}${id}-p.webp`} />
      <img
        src={`${POSTER}${id}.webp`}
        alt={id === 'product' ? 'A slate-faced charcoal interlock block with a scored T-joint' : ''}
        width={1760}
        height={1100}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
      />
    </picture>
  );
}

type Bound = { tl: { progress: (p: number) => void }; st: { start: number; end: number; progress: number }; kill: () => void };

function HeroLive({ live, onFail }: { live: boolean; onFail: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const overlay = useRef(null);
  const blocks = useRef<(HTMLButtonElement | null)[]>([]);
  const bound = useRef<Bound | null>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [portrait, setPortrait] = useState<boolean | null>(null);
  const quality = useMemo(() => (live ? pickQuality() : null), [live]);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (!live) return;
    const on = () => setPortrait(isPortrait());
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, [live]);

  // Scroll drives the whole timeline (GSAP is loaded with the hero, client-side only)
  useLayoutEffect(() => {
    if (!live || portrait === null || !root.current) return;
    let current = -1;
    let dead = false;
    const onProgress = (p: number) => {
      let i = 0;
      const edges = [0.16, 0.5, 0.71, 0.88];
      while (i < 4 && p > edges[i]) i++;
      if (i === current) return;
      current = i;
      blocks.current.forEach((b, n) => {
        b?.classList.toggle('is-laid', n <= i);
        b?.toggleAttribute('aria-current', n === i);
      });
    };
    import('../hero/heroTimeline').then(({ bindScroll }) => {
      if (dead || !root.current) return;
      const b = bindScroll({ root: root.current, portrait, onProgress }) as Bound;
      bound.current = b;
      onProgress(b.st.progress);
      b.tl.progress(b.st.progress);
    }, onFail);
    return () => {
      dead = true;
      bound.current?.kill();
      bound.current = null;
    };
  }, [live, portrait, onFail]);

  // Stop rendering while the hero is off screen or the tab is hidden
  useEffect(() => {
    if (!live || !root.current) return;
    const el = root.current;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '80px' });
    io.observe(el);
    const vis = () => setActive(!document.hidden && el.getBoundingClientRect().bottom > 0);
    document.addEventListener('visibilitychange', vis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
    };
  }, [live]);

  // Pointer steers the key light and tilts the block
  useEffect(() => {
    if (!live || !window.matchMedia('(hover: hover)').matches) return;
    let dead = false;
    let off = () => {};
    import('gsap').then(({ default: gsap }) => {
      if (dead) return;
      const x = gsap.quickTo(heroState.pointer, 'x', { duration: 0.9, ease: 'power3' });
      const y = gsap.quickTo(heroState.pointer, 'y', { duration: 0.9, ease: 'power3' });
      const on = (e: PointerEvent) => {
        x((e.clientX / window.innerWidth) * 2 - 1);
        y((e.clientY / window.innerHeight) * 2 - 1);
      };
      window.addEventListener('pointermove', on, { passive: true });
      off = () => window.removeEventListener('pointermove', on);
    });
    return () => {
      dead = true;
      off();
    };
  }, [live]);

  const go = (at: number) => {
    const st = bound.current?.st;
    if (st) window.scrollTo({ top: st.start + (st.end - st.start) * at, behavior: 'smooth' });
  };

  return (
    <div className="hero" ref={root}>
      <div className="hero__stage">
        <Poster id="product" eager className={`hero__poster${ready ? ' is-gone' : ''}`} />
        {live && quality && (
          <div className={`hero__canvas${ready ? ' is-ready' : ''}`}>
            <Suspense fallback={null}>
              <HeroCanvas overlay={overlay} active={active} quality={quality} onReady={onReady} onFail={onFail} />
            </Suspense>
          </div>
        )}
        <div className="hero__wash" aria-hidden="true" />
        <div className="hero__dusk" aria-hidden="true" />
        <AnnotationLayer ref={overlay} />
        <SceneProduct />
        <SceneSide id="precision" />
        <SceneSide id="interlock" />
        <SceneSide id="transformation" />
        <SceneSide id="brand">
          <BrandActions />
        </SceneSide>
        <p className="hero__cue" aria-hidden="true">
          Scroll to build
        </p>
        {live && (
          <nav className="laid" aria-label="Introduction scenes">
            {SCENES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                ref={(b) => {
                  blocks.current[i] = b;
                }}
                className={i === 0 ? 'is-laid' : undefined}
                onClick={() => go(s.at)}
                aria-label={`Go to scene: ${s.name}`}
              >
                <span>{s.name}</span>
              </button>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

/* Reduced motion / no WebGL: the same five scenes as rendered stills, stacked and still */
function HeroStatic() {
  return (
    <div className="hero-static">
      {SCENES.map(({ id }, i) => (
        <div className={`panel panel--${id}`} key={id}>
          <Poster id={id} eager={i === 0} />
          {id === 'product' ? (
            <SceneProduct still />
          ) : (
            <SceneSide id={id}>{id === 'brand' ? <BrandActions /> : null}</SceneSide>
          )}
        </div>
      ))}
    </div>
  );
}
