import { m, type HTMLMotionProps, type Variants } from 'framer-motion';
import { Fragment, useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Media query state; false during SSR and the first client render. */
export function useMedia(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatch(mq.matches);
    const on = () => setMatch(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

/* ───────────── Reveal on scroll ───────────── */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  ...rest
}: { children: ReactNode; delay?: number; y?: number; className?: string } & HTMLMotionProps<'div'>) {
  return (
    <m.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      className={className}
      {...rest}
    >
      {children}
    </m.div>
  );
}

/* ───────────── Text animation ───────────── */
const wordRise: Variants = {
  hidden: { y: '115%', rotate: 3 },
  show: (delay: number) => ({ y: '0%', rotate: 0, transition: { duration: 0.95, ease: EASE, delay } }),
};

/**
 * Words rise out of a mask one after another, like courses being set.
 * The real words and spaces stay in the DOM, so the heading reads and indexes normally.
 * `onLoad` plays immediately (hero); otherwise it plays once when scrolled into view.
 */
export function SplitText({
  text,
  delay = 0,
  stagger = 0.055,
  onLoad = false,
  className = '',
}: {
  text: string;
  delay?: number;
  stagger?: number;
  onLoad?: boolean;
  className?: string;
}) {
  const words = text.split(' ');
  const trigger = onLoad
    ? { animate: 'show' }
    : { whileInView: 'show', viewport: { once: true, margin: '0px 0px -12% 0px' } };
  return (
    <m.span className={className} initial="hidden" {...trigger}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="-mt-[0.1em] -mb-[0.16em] inline-block overflow-hidden pt-[0.1em] pb-[0.16em] align-top">
            <m.span className="inline-block origin-[0%_100%]" variants={wordRise} custom={delay + i * stagger}>
              {word}
            </m.span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </m.span>
  );
}

/** Image block that is "set down" from top to bottom when it enters view. */
export function ImageReveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <m.div
      className={className}
      initial={{ clipPath: 'inset(0 0 100% 0)' }}
      whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.1, delay, ease: [0.76, 0, 0.24, 1] }}
    >
      {children}
    </m.div>
  );
}

/* ───────────── Buttons / links ───────────── */
type Variant = 'primary' | 'dark' | 'whatsapp' | 'outline-light' | 'outline-dark' | 'light';

const variants: Record<Variant, string> = {
  primary: 'bg-crimson text-white hover:bg-crimson-deep',
  dark: 'bg-charcoal text-white hover:bg-ink',
  light: 'bg-paper text-ink hover:bg-white',
  whatsapp: 'bg-wa text-white hover:bg-[#188046]',
  'outline-light': 'border border-white/30 text-white hover:border-white hover:bg-white hover:text-ink',
  'outline-dark': 'border border-charcoal/30 text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-paper',
};

export const btnBase =
  'group/btn relative inline-flex min-h-12 items-center justify-center gap-2.5 rounded-[3px] px-6 text-[0.95rem] font-semibold transition-[background-color,color,border-color] duration-200 ease-out active:translate-y-px disabled:pointer-events-none disabled:opacity-60';

export function btnClass(variant: Variant = 'primary', extra = '') {
  return `${btnBase} ${variants[variant]} ${extra}`;
}

export function ButtonLink({
  variant = 'primary',
  className = '',
  children,
  external,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant; external?: boolean }) {
  return (
    <a
      className={btnClass(variant, className)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      {children}
    </a>
  );
}

/** Arrow that nudges on hover (inside a .group/btn) */
export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={`size-4 transition-transform duration-300 ease-out group-hover/btn:translate-x-1 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <path d="M1 8h13M9 3l5 5-5 5" />
    </svg>
  );
}

/* ───────────── Section heading ───────────── */
export function SectionIntro({
  title,
  description,
  tone = 'light',
  id,
  aside,
}: {
  title: string;
  description?: string;
  tone?: 'light' | 'dark';
  id: string;
  aside?: ReactNode;
}) {
  const dark = tone === 'dark';
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-8">
        <h2
          id={id}
          className={`display text-balance text-[2.3rem] sm:text-5xl lg:text-[4.1rem] ${dark ? 'text-white' : 'text-ink'}`}
        >
          <SplitText text={title} />
        </h2>
      </div>
      {(description || aside) && (
        <Reveal delay={0.25} className="lg:col-span-4">
          {description && (
            <p className={`text-pretty text-lg leading-relaxed ${dark ? 'text-white/65' : 'text-stone-dark'}`}>{description}</p>
          )}
          {aside}
        </Reveal>
      )}
    </div>
  );
}
