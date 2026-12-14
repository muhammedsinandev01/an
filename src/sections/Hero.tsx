import { MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Img } from '../components/Img';
import { WhatsAppIcon } from '../components/icons';
import { Arrow, ButtonLink } from '../components/ui';
import { site } from '../config/site';
import { hero } from '../data/content';
import { whatsappUrl } from '../utils/whatsapp';

/** Plays the short site loop on large screens only, after load, when motion & data allow. */
function useHeroLoop() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const ok =
      window.matchMedia('(min-width: 1024px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !conn?.saveData;
    if (!ok) return;
    const start = () => setEnabled(true);
    if (document.readyState === 'complete') {
      const t = window.setTimeout(start, 1200);
      return () => window.clearTimeout(t);
    }
    window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, []);
  return enabled;
}

export function Hero() {
  const loop = useHeroLoop();
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink text-white">
      {/* subtle paver-joint grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden opacity-[0.06] lg:block"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: '96px 48px',
          maskImage: 'linear-gradient(90deg, black 0%, transparent 60%)',
        }}
      />

      <div className="container-x relative grid min-h-[100svh] grid-cols-1 content-end gap-10 pt-28 pb-10 lg:grid-cols-12 lg:content-center lg:gap-12 lg:pt-36 lg:pb-16">
        {/* Media — full-bleed background on mobile, framed portrait panel on desktop */}
        <div className="absolute inset-0 -z-10 lg:relative lg:inset-auto lg:z-0 lg:order-2 lg:col-span-5 lg:col-start-8 lg:self-center">
          <div className="relative h-full w-full overflow-hidden lg:aspect-[4/5] lg:h-auto animate-hero-fade">
            <Img
              asset={hero.image}
              alt={hero.imageAlt}
              sizes="(min-width: 1024px) 34vw, 100vw"
              priority
              className="h-full w-full object-cover"
              position="50% 60%"
            />
            {loop && (
              <video
                ref={videoRef}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing ? 'opacity-100' : 'opacity-0'}`}
                src={hero.loop}
                muted
                autoPlay
                loop
                playsInline
                preload="auto"
                aria-hidden="true"
                tabIndex={-1}
                onPlaying={() => setPlaying(true)}
                style={{ objectPosition: '50% 60%' }}
              />
            )}
            {/* mobile legibility overlay */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(180deg,rgba(23,26,24,0.55)_0%,rgba(23,26,24,0.15)_30%,rgba(23,26,24,0.75)_62%,#171a18_100%)] lg:hidden"
            />
            {/* desktop caption */}
            <div className="absolute inset-x-0 bottom-0 hidden items-end justify-between gap-4 bg-gradient-to-t from-black/70 to-transparent p-5 pt-16 lg:flex">
              <p className="text-sm leading-snug text-white/85">
                                <span className="eyebrow block text-white/55">On site</span>
                                Charcoal rectangular pavers, residential driveway
              </p>
              <span className="eyebrow shrink-0 text-white/55">AN-P01</span>
            </div>
          </div>
        </div>

        {/* Copy */}
        <div className="@container relative lg:order-1 lg:col-span-7">
          <p className="eyebrow text-white/70 animate-hero-rise">Manufacturer · Vellanchira, Panavoor</p>
          <h1
            id="hero-title"
            className="display mt-6 text-balance text-[clamp(1.9rem,10.2cqi,5.4rem)] animate-hero-rise [animation-delay:80ms]"
          >
            Interlock Pavers &amp; Exterior Tiles in{' '}
            <span className="text-white/55">Thiruvananthapuram</span>
          </h1>
          <p className="mt-7 max-w-xl text-pretty text-lg leading-relaxed text-white/75 sm:text-xl animate-hero-rise [animation-delay:160ms]">
            Explore interlock pavers and exterior tiles for residential and commercial spaces, directly from our
            manufacturing unit in Panavoor.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row animate-hero-rise [animation-delay:240ms]">
            <ButtonLink href="#contact" variant="primary" className="sm:min-w-44">
              Get a Quote <Arrow />
            </ButtonLink>
            <ButtonLink href={whatsappUrl()} variant="outline-light" external className="sm:min-w-44">
              <WhatsAppIcon className="size-5 text-[#25D366]" /> WhatsApp Us
            </ButtonLink>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 text-sm sm:grid-cols-3 lg:mt-16 animate-hero-rise [animation-delay:340ms]">
            <div>
              <dt className="eyebrow text-white/60">Products</dt>
              <dd className="mt-1.5 font-medium text-white/90">Interlock pavers &amp; exterior tiles</dd>
            </div>
            <div>
              <dt className="eyebrow text-white/60">For</dt>
              <dd className="mt-1.5 font-medium text-white/90">Homes, shops &amp; commercial sites</dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="eyebrow text-white/60">Made at</dt>
              <dd className="mt-1.5 flex items-start gap-1.5 font-medium text-white/90">
                <MapPin className="mt-0.5 size-4 shrink-0 text-crimson" aria-hidden="true" />
                Own unit, {site.address.street}
              </dd>
            </div>
          </dl>
        </div>

      </div>
    </section>
  );
}
