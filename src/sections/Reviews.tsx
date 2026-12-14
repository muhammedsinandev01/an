import { Quote, Star } from 'lucide-react';
import { GoogleIcon } from '../components/icons';
import { Arrow, ButtonLink, Reveal, SectionIntro } from '../components/ui';
import { site } from '../config/site';
import { reviews, type Review } from '../data/content';

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} aria-hidden="true" className={`size-4 ${i < rating ? 'fill-[#F4B400] text-[#F4B400]' : 'text-charcoal/20'}`} />
      ))}
    </span>
  );
}

function ReviewCard({ r }: { r: Review }) {
  return (
    <figure className="flex h-full flex-col border border-charcoal/10 bg-white p-7 sm:p-8">
      <div className="flex items-center justify-between">
        <Stars rating={r.rating} />
        <GoogleIcon className="size-5" />
      </div>
      <blockquote className="mt-6 flex-1 text-pretty text-lg leading-relaxed text-charcoal">“{r.text}”</blockquote>
      <figcaption className="mt-8 flex items-center gap-3 border-t border-charcoal/10 pt-5">
        <span className="grid size-10 place-items-center bg-ink text-sm font-semibold text-white">{r.name.charAt(0)}</span>
        <span>
          <span className="block font-semibold text-ink">{r.name}</span>
          {r.when && <span className="block text-sm text-stone-dark">{r.when} · Google review</span>}
        </span>
      </figcaption>
    </figure>
  );
}

export function Reviews() {
  const has = reviews.length > 0;
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-paper py-24 sm:py-32 lg:py-40">
      <div className="container-x">
        <SectionIntro
          id="reviews-title"
          index="04"
          label="Reviews"
          title="What Our Customers Say"
          description={
            has
              ? 'Reviews left by our customers on Google.'
              : 'Hear it from the people who have built with our pavers and tiles — read their reviews on Google.'
          }
        />

        {has ? (
          <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <li key={`${r.name}-${i}`}>
                <Reveal delay={(i % 3) * 0.08} className="h-full">
                  <ReviewCard r={r} />
                </Reveal>
              </li>
            ))}
          </ul>
        ) : (
          <Reveal className="mt-14 grid overflow-hidden border border-charcoal/10 bg-white lg:grid-cols-12">
            <div className="relative flex flex-col justify-between gap-10 bg-ink p-8 text-white sm:p-10 lg:col-span-5">
              <Quote className="size-10 text-crimson" strokeWidth={1.25} aria-hidden="true" />
              <p className="text-2xl leading-snug font-semibold tracking-[-0.02em] text-balance sm:text-3xl">
                Our pavers are already laid at homes, commercial buildings and public sites.
              </p>
            </div>
            <div className="flex flex-col justify-center gap-8 p-8 sm:p-10 lg:col-span-7 lg:p-14">
              <div className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center border border-charcoal/10">
                  <GoogleIcon className="size-7" />
                </span>
                <div>
                  <p className="text-lg font-semibold text-ink">AN Industries on Google</p>
                  <p className="text-stone-dark">Read customer reviews on our Google Business Profile.</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={site.googleReviewsUrl} external variant="outline-dark">
                  <GoogleIcon className="size-5" /> See Google Reviews
                </ButtonLink>
                <ButtonLink href="#contact" variant="primary">
                  Get a Quote <Arrow />
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        )}

        {has && (
          <Reveal className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={site.googleReviewsUrl} external variant="outline-dark">
              <GoogleIcon className="size-5" /> See Google Reviews
            </ButtonLink>
            <ButtonLink href="#contact" variant="primary">
              Get a Quote <Arrow />
            </ButtonLink>
          </Reveal>
        )}
      </div>
    </section>
  );
}
