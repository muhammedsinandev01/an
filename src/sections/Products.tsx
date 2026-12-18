import { AnimatePresence, m } from 'framer-motion';
import { Maximize2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Img } from '../components/Img';
import { Lightbox } from '../components/Lightbox';
import { WhatsAppIcon } from '../components/icons';
import { Arrow, ButtonLink, ImageReveal, Reveal, SectionIntro, SplitText, btnClass } from '../components/ui';
import { designAlt, designs, products, type DesignShape } from '../data/content';
import { useEnquiry } from '../hooks/useEnquiry';
import { designEnquiryMessage, productEnquiryMessage, whatsappUrl } from '../utils/whatsapp';

const filters: ('All' | DesignShape)[] = ['All', 'Rectangular', 'Square & slab'];

function ProductBlocks() {
  const { startEnquiry } = useEnquiry();
  return (
    <div className="mt-16 grid gap-20 lg:mt-24 lg:gap-28">
      {products.map((p, i) => (
        <article key={p.id} aria-labelledby={`product-${p.index}`} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className={`lg:col-span-6 ${i % 2 ? 'lg:order-2' : ''}`}>
            <ImageReveal className="relative aspect-[4/3] overflow-hidden bg-cement">
              <Img
                asset={p.image}
                alt={p.alt}
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="h-full w-full object-cover"
                position="50% 62%"
              />
            </ImageReveal>
          </div>
          <Reveal className={`lg:col-span-6 lg:max-w-xl ${i % 2 ? 'lg:order-1' : 'lg:pl-6'}`}>
            <h3 id={`product-${p.index}`} className="display text-4xl text-ink sm:text-5xl">
              <SplitText text={p.title} />
            </h3>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-stone-dark">{p.description}</p>
            <div className="mt-8">
              <p className="label text-stone-dark">Ideal for</p>
              <ul className="mt-3 border-t border-charcoal/15">
                {p.idealFor.map((use) => (
                  <li key={use} className="flex items-center gap-3 border-b border-charcoal/15 py-2.5 font-medium text-ink">
                    <span aria-hidden="true" className="h-1.5 w-3 bg-charcoal/70" />
                    {use}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={() => startEnquiry({ product: p.id, reference: '' })} className={btnClass('dark')}>
                Enquire Now <Arrow />
              </button>
              <ButtonLink href={whatsappUrl(productEnquiryMessage(p.title.toLowerCase()))} external variant="outline-dark">
                <WhatsAppIcon className="size-5 text-wa" /> Ask on WhatsApp
              </ButtonLink>
            </div>
          </Reveal>
        </article>
      ))}
    </div>
  );
}

function DesignGallery() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [open, setOpen] = useState<number | null>(null);
  const { startEnquiry } = useEnquiry();

  const list = useMemo(() => (filter === 'All' ? designs : designs.filter((d) => d.shape === filter)), [filter]);
  const current = open !== null ? list[open] : null;

  return (
    <div className="mt-28 lg:mt-36" id="designs">
      <div className="flex flex-col gap-6 border-t border-charcoal/20 pt-8 lg:flex-row lg:items-end lg:justify-between">
        <Reveal>
          <h3 className="display text-4xl text-ink sm:text-5xl">
            <SplitText text="Our Designs" />
          </h3>
          <p className="mt-4 max-w-xl text-pretty text-stone-dark">
            Patterns and colours as laid at our customers’ sites. Tap a design to see it larger and enquire about it.
          </p>
        </Reveal>
        <div role="group" aria-label="Filter designs by pattern" className="-mx-5 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className="relative shrink-0 px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-stone-dark transition-colors hover:text-ink aria-pressed:text-ink"
            >
              {f}
              <span className="label ml-1.5 text-[0.65rem] text-stone">
                {f === 'All' ? designs.length : designs.filter((d) => d.shape === f).length}
              </span>
              {filter === f && (
                <m.span
                  layoutId="design-filter"
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0 h-[3px] bg-crimson"
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3 lg:gap-y-12">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((d, i) => (
            <m.li
              key={d.ref}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <button type="button" onClick={() => setOpen(i)} className="group block w-full text-left">
                <span className="relative block aspect-square overflow-hidden bg-cement">
                  <Img
                    asset={d.image}
                    alt={designAlt(d)}
                    sizes="(min-width: 1024px) 30vw, 50vw"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <span className="absolute right-2 bottom-2 grid size-8 place-items-center bg-paper text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 max-lg:opacity-100">
                    <Maximize2 className="size-3.5" aria-hidden="true" />
                  </span>
                </span>
                <span className="mt-3 flex items-baseline justify-between gap-3 border-t border-charcoal/15 pt-2.5">
                  <span className="label text-crimson">{d.ref}</span>
                  <span className="truncate text-right text-xs text-stone-dark">{d.colours}</span>
                </span>
                <span className="sr-only">View design </span>
                <span className="mt-1 block font-semibold leading-snug text-ink group-hover:underline sm:text-lg">{d.label}</span>
              </button>
            </m.li>
          ))}
        </AnimatePresence>
      </ul>

      <Reveal className="mt-14 flex flex-col items-start justify-between gap-5 bg-concrete p-6 sm:flex-row sm:items-center sm:p-8">
        <p className="max-w-xl text-pretty text-charcoal">
          <span className="font-semibold">Looking for a different pattern or colour?</span>{' '}
          <span className="text-stone-dark">Ask us for the full catalogue — we’ll share what’s available now.</span>
        </p>
        <ButtonLink
          href={whatsappUrl('Hello AN Industries, please share your full catalogue of interlock and exterior tile designs.')}
          external
          variant="whatsapp"
          className="shrink-0"
        >
          <WhatsAppIcon /> Request the catalogue
        </ButtonLink>
      </Reveal>

      <Lightbox
        open={current !== null}
        items={list.map((d) => ({ type: 'image' as const, image: d.image, alt: designAlt(d) }))}
        index={open ?? 0}
        onIndex={setOpen}
        onClose={() => setOpen(null)}
        eyebrow={current?.ref}
        title={current ? current.label : ''}
        description={current ? `${current.colours}. Photographed at a customer site. Exact shades can vary with batch and lighting — ask us for a sample.` : ''}
        actions={
          current && (
            <>
              <a
                href={whatsappUrl(designEnquiryMessage(current.ref, `${current.label} — ${current.colours}`))}
                target="_blank"
                rel="noopener noreferrer"
                className={btnClass('whatsapp')}
              >
                <WhatsAppIcon /> Enquire about this design
              </a>
              <button
                type="button"
                className={btnClass('outline-light')}
                onClick={() => {
                  const ref = `${current.ref} · ${current.label} (${current.colours})`;
                  setOpen(null);
                  window.setTimeout(() => startEnquiry({ reference: ref }), 350);
                }}
              >
                Add to quote form <Arrow />
              </button>
            </>
          )
        }
      />
    </div>
  );
}

export function Products() {
  return (
    <section id="products" aria-labelledby="products-title" className="bg-paper py-24 sm:py-32 lg:py-36">
      <div className="container-x">
        <SectionIntro
          id="products-title"
          title="Explore Our Products & Designs"
          description="Find the right pattern and colour for your outdoor space."
        />
        <ProductBlocks />
        <DesignGallery />
      </div>
    </section>
  );
}
