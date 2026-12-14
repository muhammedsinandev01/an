import { AnimatePresence, m } from 'framer-motion';
import { useEffect, useState } from 'react';
import { whatsappUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './icons';

/**
 * Always-available WhatsApp button (bottom-right).
 * - Appears after a short scroll so it doesn't compete with the hero CTAs.
 * - Respects iOS/Android safe-area insets.
 * - Pulse is CSS-only and disabled under prefers-reduced-motion.
 */
export function FloatingWhatsApp() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.35);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <m.a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with AN Industries on WhatsApp"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          className="group fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center sm:right-6 sm:bottom-6"
        >
          <span className="pointer-events-none mr-3 hidden translate-x-2 bg-ink px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white opacity-0 shadow-lg transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 lg:block">
            Chat with us on WhatsApp
          </span>
          <span className="relative grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-6px_rgba(37,211,102,0.6)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95 sm:size-[3.75rem]">
            <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[#25D366] animate-wa-pulse" />
            <WhatsAppIcon className="relative size-7 sm:size-8" />
          </span>
        </m.a>
      )}
    </AnimatePresence>
  );
}
