import { AnimatePresence, m } from 'framer-motion';
import { Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { site } from '../config/site';
import { nav } from '../data/content';
import { useScrolled, useScrollLock } from '../hooks/useScrolled';
import { telUrl, whatsappUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './icons';
import { Mark } from './Mark';
import { Arrow, btnClass } from './ui';

function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="group flex items-center gap-3">
      <Mark
        className={`h-10 w-auto shrink-0 transition-[color,transform] duration-300 ease-out group-hover:-translate-y-0.5 ${
          light ? 'text-white' : 'text-crimson'
        }`}
      />
      <span className="leading-none">
        <span className={`wide block text-[0.95rem] font-extrabold tracking-[0.04em] whitespace-nowrap ${light ? 'text-white' : 'text-ink'}`}>
          AN INDUSTRIES
        </span>
        <span className={`label mt-1 block text-[0.6rem] whitespace-nowrap ${light ? 'text-white/55' : 'text-stone-dark'}`}>
          Panavoor{site.established ? ` · Est. ${site.established}` : ''}
        </span>
        <span className="sr-only"> — back to top</span>
      </span>
    </a>
  );
}

/** True while the dark 3D hero sits under the navbar. */
function useOverHero() {
  const [over, setOver] = useState(true);
  useEffect(() => {
    const el = document.getElementById('top');
    if (!el) return setOver(false);
    const io = new IntersectionObserver(([e]) => setOver(e.isIntersecting), { rootMargin: '0px 0px -94% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return over;
}

function useActiveSection() {
  const [active, setActive] = useState('#top');
  useEffect(() => {
    const ids = nav.map((n) => n.href.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`));
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

export function Navbar() {
  const scrolled = useScrolled(24);
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const dark = useOverHero();
  useScrollLock(open);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-500 ${
          dark ? 'border-white/10 bg-ink/35' : 'border-white/60 bg-paper/80'
        } ${scrolled && !dark ? 'shadow-[0_1px_0_rgba(38,40,43,0.14)]' : ''}`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <div className="container-x flex h-[4.5rem] items-center justify-between">
          <Logo light={dark} />

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => {
                const on = active === item.href;
                return (
                  <li key={item.href} className="relative">
                    <a
                      href={item.href}
                      aria-current={on ? 'true' : undefined}
                      className={`block px-3.5 py-2 text-[0.92rem] font-medium transition-colors ${
                        dark
                          ? on
                            ? 'text-white'
                            : 'text-white/65 hover:text-white'
                          : on
                            ? 'text-ink'
                            : 'text-stone-dark hover:text-ink'
                      }`}
                    >
                      {item.label}
                    </a>
                    {on && (
                      <m.span
                        layoutId="nav-block"
                        aria-hidden="true"
                        className="absolute -bottom-1 left-1/2 h-1.5 w-3 -translate-x-1/2 bg-crimson"
                        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={telUrl(site.phones[0].e164)}
              className={`hidden items-center gap-2 px-3 py-2 text-[0.92rem] font-semibold tabular-nums transition-colors lg:flex ${
                dark ? 'text-white hover:text-white/75' : 'text-ink hover:text-crimson'
              }`}
            >
              <Phone className="size-4" strokeWidth={1.75} aria-hidden="true" />
              {site.phones[0].display}
            </a>
            <span className="hidden sm:block">
              <a href="#contact" className={btnClass('primary', 'min-h-11 px-5 whitespace-nowrap')}>
                Get a Quote <Arrow />
              </a>
            </span>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className={`relative z-[60] grid size-11 place-items-center xl:hidden ${dark ? 'text-white' : 'text-ink'}`}
            >
              <Menu className="size-6" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-[60] flex flex-col bg-ink/75 text-white backdrop-blur-2xl backdrop-saturate-150 xl:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="container-x flex h-[4.5rem] items-center justify-between">
              <Logo light />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid size-11 place-items-center text-white"
              >
                <X className="size-6" />
              </button>
            </div>
            <nav aria-label="Mobile" className="container-x flex-1 overflow-y-auto pt-4">
              <ul className="border-t border-white/12">
                {nav.map((item, i) => (
                  <m.li
                    key={item.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="border-b border-white/12"
                  >
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="wide flex items-center justify-between py-4 text-[clamp(1.4rem,6.5vw,1.9rem)] font-bold tracking-[-0.03em]"
                    >
                      {item.label}
                      <span className="label text-white/45">0{i + 1}</span>
                    </a>
                  </m.li>
                ))}
              </ul>
            </nav>
            <div className="container-x grid gap-2 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:grid-cols-2">
              <a href="#contact" onClick={() => setOpen(false)} className={btnClass('primary')}>
                Get a Quote <Arrow />
              </a>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={btnClass('whatsapp')}>
                <WhatsAppIcon /> WhatsApp Us
              </a>
              <a href={telUrl(site.phones[0].e164)} className={btnClass('outline-light', 'sm:col-span-2')}>
                <Phone className="size-4" aria-hidden="true" /> Call {site.phones[0].display}
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
