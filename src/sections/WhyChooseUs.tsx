import { Img } from '../components/Img';
import { ImageReveal, Reveal, SplitText } from '../components/ui';
import { site } from '../config/site';
import { aboutImage, features } from '../data/content';

export function WhyChooseUs() {
  return (
    <section id="about" aria-labelledby="about-title" className="bg-concrete py-24 sm:py-32 lg:py-36">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <h2 id="about-title" className="display text-balance text-[2.3rem] text-ink sm:text-5xl lg:text-[3.6rem]">
                <SplitText text="Why Choose AN Industries" />
              </h2>
              <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-stone-dark">
                AN Industries is an interlock manufacturer in Trivandrum, making and supplying interlock pavers and exterior
                tiles from Vellanchira, Panavoor.
              </p>
            </Reveal>
            <div className="relative mt-10">
              <ImageReveal className="relative aspect-[4/3] overflow-hidden bg-cement">
                <Img
                  asset={aboutImage.image}
                  alt={aboutImage.alt}
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="h-full w-full object-cover"
                  position="50% 60%"
                />
                {site.established && (
                  <div className="glass-dark absolute bottom-4 left-4 rounded-[3px] px-5 py-4 text-white">
                    <p className="label text-white/70">Established</p>
                    <p className="wide mt-1 text-4xl font-extrabold tracking-[-0.03em] tabular-nums">{site.established}</p>
                  </div>
                )}
              </ImageReveal>
            </div>
          </div>
        </div>

        <ol className="lg:col-span-6 lg:col-start-7 lg:self-start">
          {features.map((f, i) => (
            <li key={f.title} className="border-t border-charcoal/20 last:border-b">
              <Reveal delay={0.05} className="grid gap-3 py-8 sm:grid-cols-[5rem_1fr] sm:py-10">
                <span className="label pt-1.5 text-crimson">0{i + 1}</span>
                <div>
                  <h3 className="wide text-2xl font-bold tracking-[-0.025em] text-ink sm:text-[1.75rem]">{f.title}</h3>
                  <p className="mt-2 max-w-md text-pretty text-lg leading-relaxed text-stone-dark">{f.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
