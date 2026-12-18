import { AnimatePresence, m } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import type { ImageAsset } from '../data/content';
import { useScrollLock } from '../hooks/useScrolled';
import { Img } from './Img';

export interface LightboxItem {
  type: 'image' | 'video';
  image: ImageAsset;
  alt: string;
  src?: string;
  poster?: string;
}

interface LightboxProps {
  open: boolean;
  items: LightboxItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  /** Title + meta shown beside the media */
  title: string;
  eyebrow?: string;
  description?: string;
  /** CTA area (e.g. WhatsApp enquiry) */
  actions?: ReactNode;
}

export function Lightbox({ open, items, index, onIndex, onClose, title, eyebrow, description, actions }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  useScrollLock(open);

  const count = items.length;
  const go = useCallback((d: number) => onIndex((index + d + count) % count), [index, count, onIndex]);

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement;
    const t = window.setTimeout(() => closeRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && count > 1) go(1);
      else if (e.key === 'ArrowLeft' && count > 1) go(-1);
      else if (e.key === 'Tab' && dialogRef.current) {
        // keep focus inside the dialog
        const f = dialogRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),video[controls]');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      returnFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open, go, onClose, count]);

  const item = items[index];

  return (
    <AnimatePresence>
      {open && item && (
        <m.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[70] flex flex-col bg-ink/80 text-white backdrop-blur-2xl backdrop-saturate-150 lg:flex-row"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {/* Media stage */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center p-3 pt-16 sm:p-6 sm:pt-20 lg:p-12">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={index}
                className="relative flex h-full w-full items-center justify-center"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                drag={count > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70) go(1);
                  else if (info.offset.x > 70) go(-1);
                }}
              >
                {item.type === 'video' && item.src ? (
                  <video
                    key={item.src}
                    src={item.src}
                    poster={item.poster}
                    controls
                    autoPlay
                    muted
                    playsInline
                    preload="metadata"
                    className="max-h-full max-w-full bg-black object-contain"
                    aria-label={item.alt}
                  />
                ) : (
                  <Img
                    asset={item.image}
                    alt={item.alt}
                    sizes="(min-width: 1024px) 70vw, 100vw"
                    className="max-h-[calc(100svh-15rem)] w-auto max-w-full object-contain lg:max-h-[calc(100svh-6rem)]"
                  />
                )}
              </m.div>
            </AnimatePresence>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous"
                  className="absolute top-1/2 left-2 grid size-12 -translate-y-1/2 place-items-center rounded-[3px] glass-dark transition-colors hover:bg-white hover:text-ink sm:left-4"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next"
                  className="absolute top-1/2 right-2 grid size-12 -translate-y-1/2 place-items-center rounded-[3px] glass-dark transition-colors hover:bg-white hover:text-ink sm:right-4"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>

          {/* Info panel */}
          <aside className="shrink-0 border-t border-white/10 bg-ink px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 lg:flex lg:w-[380px] lg:flex-col lg:border-t-0 lg:border-l lg:px-10 lg:pt-28 lg:pb-10">
            {eyebrow && <p className="label text-white/55">{eyebrow}</p>}
            <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] lg:text-2xl">{title}</h3>
            {description && <p className="mt-2 hidden text-sm leading-relaxed text-white/65 sm:block lg:mt-4">{description}</p>}
            <p className="mt-2 text-xs text-white/60 lg:mt-4" aria-live="polite">
              {item.alt}
              {count > 1 && (
                <span className="ml-2 tabular-nums">
                  · {index + 1}/{count}
                </span>
              )}
            </p>
            {actions && <div className="mt-4 grid gap-2 lg:mt-auto">{actions}</div>}
          </aside>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 grid size-12 place-items-center bg-white/10 transition-colors hover:bg-white hover:text-ink sm:top-5 sm:right-5"
          >
            <X className="size-5" />
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
