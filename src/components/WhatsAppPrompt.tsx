import { AnimatePresence, m } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { whatsappUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './icons';
import { Mark } from './Mark';

const DELAY_MS = 3000;
const SEEN_KEY = 'an-wa-prompt-seen';

/**
 * Chat-style card that slides in 3 seconds after the page loads and opens WhatsApp on click.
 * Shown once per browser session, never steals focus, and closes with its X or Escape.
 * It sits above the floating WhatsApp button so the two never overlap.
 */
export function WhatsAppPrompt() {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {
      /* storage blocked: still show it once per page load */
    }
    const show = window.setTimeout(() => {
      setOpen(true);
      try {
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch {
        /* ignore */
      }
    }, DELAY_MS);
    return () => window.clearTimeout(show);
  }, []);

  // A short "typing…" beat before the message appears
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => setTyping(false), 900);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="wa-prompt-title"
          aria-describedby="wa-prompt-text"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          className="glass-dark fixed inset-x-3 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.5rem)] z-[45] origin-bottom-right overflow-hidden rounded-[6px] text-white sm:inset-x-auto sm:right-6 sm:bottom-[6.5rem] sm:w-[22rem]"
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white">
              <Mark className="h-6 w-auto text-crimson" />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span id="wa-prompt-title" className="wide block text-[0.95rem] font-bold tracking-[0.02em]">
                AN Industries
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-xs text-white/60">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#25D366]" />
                On WhatsApp
              </span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp message"
              className="-mr-1.5 grid size-9 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="size-4.5" />
            </button>
          </div>

          {/* Message */}
          <div className="px-4 pt-4 pb-4">
            <div className="relative max-w-[92%] rounded-[4px] rounded-tl-none bg-white px-3.5 py-2.5 text-[0.92rem] leading-snug text-ink shadow-[0_6px_18px_-10px_rgba(0,0,0,0.6)]">
              <AnimatePresence mode="wait" initial={false}>
                {typing ? (
                  <m.span
                    key="typing"
                    className="flex h-5 items-center gap-1"
                    aria-hidden="true"
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    {[0, 1, 2].map((i) => (
                      <m.span
                        key={i}
                        className="size-1.5 rounded-full bg-stone"
                        animate={{ y: [0, -3, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }}
                      />
                    ))}
                  </m.span>
                ) : (
                  <m.p
                    key="text"
                    id="wa-prompt-text"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    Hello! Planning a driveway, courtyard or car porch? Message us on WhatsApp for designs and rates.
                  </m.p>
                )}
              </AnimatePresence>
            </div>

            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="group/btn mt-4 flex min-h-12 w-full items-center justify-center gap-2.5 rounded-[3px] bg-[#25D366] px-5 text-[0.95rem] font-semibold text-ink transition-colors hover:bg-[#2ee073] active:translate-y-px"
            >
              <WhatsAppIcon className="size-5" />
              Chat on WhatsApp
            </a>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
