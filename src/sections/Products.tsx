import { AnimatePresence, m } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Img } from '../components/Img';
import { Lightbox } from '../components/Lightbox';
import { WhatsAppIcon } from '../components/icons';
import { Arrow, ButtonLink, Reveal, SectionIntro, btnClass } from '../components/ui';
import { designAlt, designs, products, type DesignShape } from '../data/content';
import { useEnquiry } from '../hooks/useEnquiry';
import { designEnquiryMessage, productEnquiryMessage, whatsappUrl } from '../utils/whatsapp';

const filters: ('All' | DesignShape)[] = ['All', 'Rectangular', 'Zig-zag', 'Square & slab'];

function ProductBlocks() {
  const { startEnquiry } = useEnquiry();
  return (
    <div className="mt-16 grid gap-6 lg:mt-24 lg:grid-cols-2 lg:gap-8">
      {products.map((p, i) => (
        <Reveal key={p.id} delay={i * 0.1}>
          <article
            aria-labelledby={`product-${p.index}`}
            className="group flex h-full flex-col border border-charcoal/10 bg-white"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-sand sm:aspect-[16/10]">
              <Img
                asset={p.image}
                alt={p.alt}
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="h-full w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.045]"
                position="50% 62%"
              />
              <span className="absolute top-0 left-0 bg-ink px-3.5 py-2 text-xs font-semibold tracking-[0.16em] text-white">
                {p.index}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-8 lg:p-10">
              <h3 id={`product-${p.index}`} className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-[2.4rem]">
                {p.title}
              </h3>
              <p className="mt-3 max-w-md text-lg leading-relaxed text-stone-dark">{p.description}</p>
              <div className="mt-7 border-t border-charcoal/10 pt-5">
                <p className="eyebrow text-stone-dark">Ideal for</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {p.idealFor.map((use) => (
                    <li key={use} className="border border-charcoal/12 px-3 py-1.5 text-sm font-medium text-charcoal">
                      {use}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-auto flex flex-col gap-2 pt-8 sm:flex-row">
                <button
                  type="button"
                  onClick={() => startEnquiry({ product: p.id, reference: '' })}
                  className={btnClass('primary')}
                >
                  Enquire Now <Arrow />
                </button>
                <ButtonLink href={whatsappUrl(productEnquiryMessage(p.title.toLowerCase()))} external variant="outline-dark">
                  <WhatsAppIcon className="size-5 text-wa" /> Ask on WhatsApp
                </ButtonLink>
              </div>
            </div>
          </article>
        </Reveal>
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
    <div className="mt-24 lg:mt-32" id="designs">
      <div className="flex flex-col gap-6 border-t border-charcoal/12 pt-8 lg:flex-row lg:items-end lg:justify-between">
        <Reveal>
          <h3 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Our Designs</h3>
          <p className="mt-3 max-w-xl text-pretty text-stone-dark">
            Patterns and colours as laid at our customers’ sites. Tap a design to see it larger and enquire about it.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div role="group" aria-label="Filter designs by pattern" className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className="shrink-0 border border-charcoal/15 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors hover:border-charcoal aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
              >
                {f}
                <span className="ml-2 tabular-nums opacity-50">
                  {f === 'All' ? designs.length : designs.filter((d) => d.shape === f).length}
                </span>
              </button>
            ))}
          </div>
        </Reveal>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((d, i) => (
            <m.li
              key={d.ref}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={i === 0 && filter === 'All' ? 'col-span-2 row-span-2' : ''}
            >
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group relative block aspect-square w-full overflow-hidden bg-sand text-left"
              >
                <Img
                  asset={d.image}
                  alt={designAlt(d)}
                  sizes={i === 0 && filter === 'All' ? '(min-width: 1024px) 46vw, 100vw' : '(min-width: 1024px) 23vw, 50vw'}
                  className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.08]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100"
                />
                <span className="absolute top-3 right-3 grid size-9 place-items-center bg-paper/90 text-ink opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 max-lg:opacity-100 max-sm:size-8">
                  <Plus className="size-4" aria-hidden="true" />
                </span>
                <span className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-5">
                  <span className="sr-only">View design </span>
                  <span className="eyebrow block text-[0.62rem] text-white/60">{d.ref}</span>
                  <span className="mt-1 block text-[0.95rem] leading-tight font-semibold sm:text-lg">{d.label}</span>
                  <span className="mt-0.5 block text-xs text-white/70 sm:text-sm">{d.colours}</span>
                </span>
              </button>
            </m.li>
          ))}
        </AnimatePresence>
      </ul>

      <Reveal className="mt-10 flex flex-col items-start justify-between gap-5 border border-charcoal/10 bg-sand/60 p-6 sm:flex-row sm:items-center sm:p-8">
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
    <section id="products" aria-labelledby="products-title" className="bg-paper py-24 sm:py-32 lg:py-40">
      <div className="container-x">
        <SectionIntro
          id="products-title"
          index="01"
          label="Products & Designs"
          title="Explore Our Products & Designs"
          description="Find the right pattern and colour for your outdoor space."
        />
        <ProductBlocks />
        <DesignGallery />
      </div>
    </section>
  );
}
