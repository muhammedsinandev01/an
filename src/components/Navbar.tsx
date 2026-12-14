import { AnimatePresence, m } from 'framer-motion';
import { Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { site } from '../config/site';
import { nav } from '../data/content';
import { useScrolled, useScrollLock } from '../hooks/useScrolled';
import { telUrl, whatsappUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './icons';
import { Arrow, btnClass } from './ui';

function Logo({ className = '' }: { className?: string }) {
  return (
    <a href="#top" className={`group flex items-center gap-3 ${className}`}>
      <span className="grid size-12 place-items-center bg-paper ring-1 ring-charcoal/10 transition-transform duration-500 group-hover:-translate-y-0.5">
        <img src="/assets/logo/an-industries-logo.webp" alt="" width={175} height={150} className="h-8 w-auto" />
      </span>
      <span className="leading-none">
        <span className="block text-[0.95rem] font-bold tracking-[0.08em] whitespace-nowrap">AN INDUSTRIES</span>
        <span className="mt-1 block text-[0.64rem] font-medium tracking-[0.16em] whitespace-nowrap uppercase opacity-60">
          Panavoor{site.established ? ` · Since ${site.established}` : ''}
        </span>
        <span className="sr-only"> — back to top</span>
      </span>
    </a>
  );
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
  const scrolled = useScrolled(40);
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  useScrollLock(open);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const solid = scrolled && !open;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow,backdrop-filter] duration-500 ${
          solid
            ? 'bg-paper/90 text-ink shadow-[0_1px_0_rgba(32,35,33,0.08)] backdrop-blur-xl'
            : 'bg-transparent text-white'
        }`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-paper focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <div className={`container-x flex items-center justify-between transition-[height] duration-500 ${solid ? 'h-[4.5rem]' : 'h-20 lg:h-24'}`}>
          <Logo />

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={active === item.href ? 'true' : undefined}
                    className="group relative px-3.5 py-2 text-[0.9rem] font-medium transition-opacity hover:opacity-100 aria-[current]:opacity-100 opacity-75"
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-crimson transition-transform duration-500 ease-out ${
                        active === item.href ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={telUrl(site.phones[0].e164)}
              className="hidden items-center gap-2 px-3 py-2 text-[0.9rem] font-medium opacity-80 transition-opacity hover:opacity-100 lg:flex"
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
              className="relative z-[60] grid size-12 place-items-center xl:hidden"
            >
              {open ? <X className="size-6 text-white" /> : <Menu className="size-6" />}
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
            className="fixed inset-0 z-[55] flex flex-col bg-ink text-white xl:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="container-x flex h-20 items-center">
              <Logo />
            </div>
            <nav aria-label="Mobile" className="container-x flex-1 overflow-y-auto pt-6">
              <ul className="border-t border-white/10">
                {nav.map((item, i) => (
                  <m.li
                    key={item.href}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="border-b border-white/10"
                  >
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline justify-between py-4 text-[1.85rem] font-semibold tracking-[-0.03em]"
                    >
                      {item.label}
                      <span className="text-xs font-medium tracking-[0.18em] text-white/60">0{i + 1}</span>
                    </a>
                  </m.li>
                ))}
              </ul>
            </nav>
            <m.div
              className="container-x grid gap-3 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:grid-cols-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <a href="#contact" onClick={() => setOpen(false)} className={btnClass('primary')}>
                Get a Quote <Arrow />
              </a>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={btnClass('whatsapp')}>
                <WhatsAppIcon /> WhatsApp Us
              </a>
              <a href={telUrl(site.phones[0].e164)} className={btnClass('outline-light', 'sm:col-span-2')}>
                <Phone className="size-4" aria-hidden="true" /> Call {site.phones[0].display}
              </a>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
