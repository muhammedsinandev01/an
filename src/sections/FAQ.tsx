import { m } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { WhatsAppIcon } from '../components/icons';
import { ButtonLink, Reveal, SplitText } from '../components/ui';
import { faqs } from '../data/faq';
import { whatsappUrl } from '../utils/whatsapp';

export function FAQ() {
  // Single-open accordion: keeps the list short and scannable on mobile.
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-concrete py-24 sm:py-32 lg:py-36">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <h2 id="faq-title" className="display text-balance text-[2.3rem] text-ink sm:text-5xl lg:text-[3.2rem]">
            <SplitText text="Frequently Asked Questions" />
          </h2>
          <p className="mt-6 max-w-sm text-pretty text-stone-dark">Can’t find your answer? Ask us directly.</p>
          <ButtonLink href={whatsappUrl()} external variant="outline-dark" className="mt-6">
            <WhatsAppIcon className="size-5 text-wa" /> Ask on WhatsApp
          </ButtonLink>
        </Reveal>

        <div className="lg:col-span-7 lg:col-start-6">
          <ul className="border-t border-charcoal/25">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              const btnId = `${uid}-q${i}`;
              const panelId = `${uid}-a${i}`;
              return (
                <li key={f.q} className="border-b border-charcoal/25">
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="group flex w-full items-start gap-5 py-6 text-left sm:py-7"
                    >
                      <span className="label mt-1.5 w-7 shrink-0 text-stone-dark">0{i + 1}</span>
                      <span className="flex-1 text-lg font-semibold tracking-[-0.015em] text-ink transition-colors group-hover:text-crimson sm:text-xl">
                        {f.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`grid size-9 shrink-0 place-items-center rounded-[3px] border transition-all duration-300 ${
                          isOpen ? 'rotate-45 border-charcoal bg-charcoal text-white' : 'border-charcoal/25 text-charcoal'
                        }`}
                      >
                        <Plus className="size-4" />
                      </span>
                    </button>
                  </h3>
                  {/* Always in the DOM (indexable); height animates open/closed */}
                  <m.div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    initial={false}
                    animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                    style={{ height: i === 0 ? 'auto' : 0, opacity: i === 0 ? 1 : 0 }}
                    inert={!isOpen}
                  >
                    <p className="max-w-2xl pb-7 pl-12 text-pretty text-lg leading-relaxed text-stone-dark">{f.a}</p>
                  </m.div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
