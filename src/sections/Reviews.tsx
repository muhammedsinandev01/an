import { Star } from 'lucide-react';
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
    <figure className="flex h-full flex-col border-t-2 border-charcoal pt-6">
      <div className="flex items-center justify-between">
        <Stars rating={r.rating} />
        <GoogleIcon className="size-5" />
      </div>
      <blockquote className="mt-5 flex-1 text-pretty text-lg leading-relaxed text-charcoal">“{r.text}”</blockquote>
      <figcaption className="mt-6 text-sm">
        <span className="block font-semibold text-ink">{r.name}</span>
        {r.when && <span className="block text-stone-dark">{r.when} · Google review</span>}
      </figcaption>
    </figure>
  );
}

export function Reviews() {
  const has = reviews.length > 0;
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-paper py-24 sm:py-32 lg:py-36">
      <div className="container-x">
        <SectionIntro
          id="reviews-title"
          title="What Our Customers Say"
          description={
            has
              ? 'Reviews left by our customers on Google.'
              : 'Hear it from the people who have built with our pavers and tiles — read their reviews on Google.'
          }
        />

        {has ? (
          <ul className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <li key={`${r.name}-${i}`}>
                <Reveal delay={(i % 3) * 0.08} className="h-full">
                  <ReviewCard r={r} />
                </Reveal>
              </li>
            ))}
          </ul>
        ) : (
          <Reveal className="mt-14 grid border-y border-charcoal/20 lg:grid-cols-12">
            <p className="wide py-10 text-[1.7rem] leading-tight font-bold tracking-[-0.025em] text-balance text-ink sm:text-4xl lg:col-span-7 lg:py-14 lg:pr-12">
              Our pavers are already laid at homes, commercial buildings and public sites.
            </p>
            <div className="flex flex-col justify-center gap-6 border-t border-charcoal/20 py-10 lg:col-span-5 lg:border-t-0 lg:border-l lg:py-14 lg:pl-12">
              <div className="flex items-center gap-4">
                <span className="grid size-12 shrink-0 place-items-center bg-white ring-1 ring-charcoal/10">
                  <GoogleIcon className="size-6" />
                </span>
                <div>
                  <p className="font-semibold text-ink">AN Industries on Google</p>
                  <p className="text-sm text-stone-dark">Read customer reviews on our Google Business Profile.</p>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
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
          <Reveal className="mt-10 flex flex-col gap-2 sm:flex-row">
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
