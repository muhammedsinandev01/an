import { m, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode, AnchorHTMLAttributes } from 'react';

/* ───────────── Reveal on scroll ───────────── */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  ...rest
}: { children: ReactNode; delay?: number; y?: number; className?: string } & HTMLMotionProps<'div'>) {
  return (
    <m.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </m.div>
  );
}

/* ───────────── Buttons / links ───────────── */
type Variant = 'primary' | 'whatsapp' | 'outline-light' | 'outline-dark' | 'ghost-dark';

const variants: Record<Variant, string> = {
  primary: 'bg-crimson text-white hover:bg-crimson-deep',
  whatsapp: 'bg-wa text-white hover:bg-[#188046]',
  'outline-light': 'border border-white/35 text-white hover:border-white hover:bg-white hover:text-ink',
  'outline-dark': 'border border-charcoal/25 text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-paper',
  'ghost-dark': 'text-charcoal hover:text-crimson',
};

export const btnBase =
  'group/btn relative inline-flex min-h-12 items-center justify-center gap-2.5 px-6 text-[0.95rem] font-semibold tracking-[-0.01em] transition-[background-color,color,border-color,transform] duration-300 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60';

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
      strokeWidth="1.6"
    >
      <path d="M1 8h13M9 3l5 5-5 5" />
    </svg>
  );
}

/* ───────────── Section heading ───────────── */
export function SectionIntro({
  index,
  label,
  title,
  description,
  tone = 'light',
  id,
  aside,
}: {
  index: string;
  label: string;
  title: string;
  description?: string;
  tone?: 'light' | 'dark';
  id: string;
  aside?: ReactNode;
}) {
  const dark = tone === 'dark';
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
      <Reveal className="lg:col-span-7">
        <p className={`eyebrow flex items-center gap-3 ${dark ? 'text-white/55' : 'text-stone-dark'}`}>
          <span className="text-crimson">{index}</span>
          {label}
        </p>
        <h2
          id={id}
          className={`display mt-5 text-balance text-[2.4rem] sm:text-5xl lg:text-[4rem] ${dark ? 'text-white' : 'text-ink'}`}
        >
          {title}
        </h2>
      </Reveal>
      {(description || aside) && (
        <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
          {description && (
            <p className={`text-pretty text-lg leading-relaxed ${dark ? 'text-white/70' : 'text-stone-dark'}`}>
              {description}
            </p>
          )}
          {aside}
        </Reveal>
      )}
    </div>
  );
}
