import { useEffect, useRef, useState } from 'react';
import { HdPhoto } from '../components/HdPhoto';
import { Reveal, SplitText } from '../components/ui';
import { processSteps } from '../data/content';

/**
 * From raw mix to finished yard. On wide screens the picture frame stays put while the steps
 * scroll past, each new picture rising over the last; on phones each step carries its own picture.
 */
export function Process() {
  const [on, setOn] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn(Number((e.target as HTMLElement).dataset.n))),
      { rootMargin: '-46% 0px -46% 0px' },
    );
    items.current.forEach((n) => n && io.observe(n));
    return () => io.disconnect();
  }, []);

  const current = processSteps[on];

  return (
    <section id="process" aria-labelledby="process-title" className="bg-paper py-24 sm:py-32 lg:py-36">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-16">
        {/* Sticky frame (wide screens) */}
        <div className="hidden lg:col-span-7 lg:block" aria-hidden="true">
          <div className="sticky top-[13vh] h-[74vh] overflow-hidden rounded-[3px] bg-concrete">
            {processSteps.map((s, n) => (
              <div
                key={s.name}
                className={`absolute inset-0 transition-[clip-path] duration-700 ease-[cubic-bezier(0.7,0,0.15,1)] ${
                  n <= on ? '[clip-path:inset(0)]' : '[clip-path:inset(100%_0_0_0)]'
                }`}
                style={{ zIndex: n }}
              >
                <HdPhoto
                  name={s.img}
                  alt=""
                  sizes="(min-width: 1024px) 54vw, 1px"
                  className={`h-full w-full object-cover ${s.kind === 'render' ? 'object-[50%_55%]' : 'object-[50%_62%]'}`}
                />
              </div>
            ))}
            <span className="glass-dark label absolute bottom-4 left-4 z-20 rounded-[3px] px-3 py-2 text-white">
              {current.kind === 'render' ? '3D illustration' : 'On site with AN Industries'}
            </span>
            <span className="label absolute top-4 right-4 z-20 rounded-[3px] bg-ink/70 px-2.5 py-1.5 text-white tabular-nums">
              0{on + 1} / 0{processSteps.length}
            </span>
          </div>
        </div>

        {/* Steps */}
        <div className="lg:col-span-5">
          <h2 id="process-title" className="display text-balance text-[2.3rem] text-ink sm:text-5xl lg:text-[3.6rem]">
            <SplitText text="From raw mix to finished yard" />
          </h2>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-stone-dark">
              How a block is made at our unit in Panavoor, and how it goes down on site.
            </p>
          </Reveal>

          <ol className="mt-12 lg:mt-[8vh]">
            {processSteps.map((s, n) => (
              <li
                key={s.name}
                data-n={n}
                ref={(el) => {
                  items.current[n] = el;
                }}
                className={`grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-5 pb-12 transition-opacity duration-300 lg:grid-cols-[4rem_minmax(0,1fr)] lg:py-[8vh] ${
                  n === on ? 'lg:opacity-100' : 'lg:opacity-40'
                }`}
              >
                <figure className="relative col-span-2 mb-5 overflow-hidden rounded-[3px] bg-concrete lg:hidden">
                  <HdPhoto
                    name={s.img}
                    alt={s.alt}
                    sizes="(min-width: 1024px) 1px, 92vw"
                    className="aspect-[4/3.2] w-full object-cover object-[50%_60%]"
                  />
                  {s.kind === 'render' && (
                    <figcaption className="glass-dark label absolute bottom-3 left-3 rounded-[3px] px-2.5 py-1.5 text-white">
                      3D illustration
                    </figcaption>
                  )}
                </figure>
                <span
                  aria-hidden="true"
                  className={`wide grid size-14 place-items-center rounded-[3px] text-2xl font-extrabold shadow-[inset_0_2px_0_rgb(255_255_255/0.3)] transition-colors duration-300 lg:size-16 ${
                    n === on ? 'bg-crimson text-white' : 'bg-crimson text-white lg:bg-concrete lg:text-ink'
                  }`}
                >
                  {n + 1}
                </span>
                <div className="pt-2.5 lg:pt-1">
                  <h3 className="wide text-2xl font-bold tracking-[-0.025em] text-ink lg:text-[2.1rem] lg:leading-[1.05]">
                    {s.name}
                  </h3>
                  <p className="mt-2.5 max-w-[38ch] text-pretty text-[1.05rem] leading-relaxed text-stone-dark">
                    {s.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
