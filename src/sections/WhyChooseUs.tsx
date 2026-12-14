import { Factory, Handshake, House, LayoutGrid, type LucideIcon } from 'lucide-react';
import { Img } from '../components/Img';
import { Reveal } from '../components/ui';
import { site } from '../config/site';
import { aboutImage, features } from '../data/content';

const icons: Record<(typeof features)[number]['icon'], LucideIcon> = {
  factory: Factory,
  grid: LayoutGrid,
  home: House,
  handshake: Handshake,
};

export function WhyChooseUs() {
  return (
    <section id="about" aria-labelledby="about-title" className="bg-sand py-24 sm:py-32 lg:py-40">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="eyebrow flex items-center gap-3 text-stone-dark">
                <span className="text-crimson">03</span>
                About Us
              </p>
              <h2 id="about-title" className="display mt-5 text-balance text-[2.4rem] text-ink sm:text-5xl lg:text-[3.6rem]">
                Why Choose AN Industries
              </h2>
              <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-stone-dark">
                AN Industries is an interlock manufacturer in Trivandrum, making and supplying interlock pavers and exterior
                tiles from Vellanchira, Panavoor.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="relative mt-10">
              <div className="aspect-[4/3] overflow-hidden bg-charcoal">
                <Img
                  asset={aboutImage.image}
                  alt={aboutImage.alt}
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="h-full w-full object-cover"
                  position="50% 60%"
                />
              </div>
              {site.established && (
                <div className="absolute -bottom-6 left-6 bg-ink px-6 py-5 text-white sm:left-auto sm:right-6">
                  <p className="eyebrow text-white/50">Since</p>
                  <p className="mt-1 text-4xl font-semibold tracking-[-0.04em] tabular-nums">{site.established}</p>
                </div>
              )}
            </Reveal>
          </div>
        </div>

        <ol className="grid border-t border-charcoal/15 sm:grid-cols-2 lg:col-span-7 lg:col-start-6 lg:self-start xl:col-span-6 xl:col-start-7">
          {features.map((f, i) => {
            const Icon = icons[f.icon];
            return (
              <li
                key={f.title}
                className={`border-b border-charcoal/15 ${i % 2 === 0 ? 'sm:border-r' : ''}`}
              >
                <Reveal delay={(i % 2) * 0.08} className="group flex h-full flex-col p-6 sm:p-8 lg:min-h-[19rem] lg:p-10">
                  <div className="flex items-start justify-between">
                    <span className="grid size-14 place-items-center border border-charcoal/15 bg-paper text-crimson transition-colors duration-500 group-hover:border-crimson group-hover:bg-crimson group-hover:text-white">
                      <Icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-stone-dark">0{i + 1}</span>
                  </div>
                  <h3 className="mt-10 text-2xl font-semibold tracking-[-0.025em] text-ink lg:mt-auto lg:pt-12">{f.title}</h3>
                  <p className="mt-3 text-pretty leading-relaxed text-stone-dark">{f.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
