import { AnimatePresence, m } from 'framer-motion';
import { Images, Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Img } from '../components/Img';
import { Lightbox } from '../components/Lightbox';
import { WhatsAppIcon } from '../components/icons';
import { Arrow, Reveal, SectionIntro, btnClass } from '../components/ui';
import { projects, type ProjectKind } from '../data/content';
import { useEnquiry } from '../hooks/useEnquiry';
import { projectEnquiryMessage, whatsappUrl } from '../utils/whatsapp';

/** Editorial order: rows of three tall paving sites interleaved with wide + tall rows. */
const ORDER = ['AN-P02', 'AN-P01', 'AN-P03', 'AN-P04', 'AN-P09', 'AN-P05', 'AN-P06', 'AN-P08', 'AN-P10', 'AN-P07'];
const filters: ('All' | ProjectKind)[] = ['All', 'Paving sites', 'Homes'];

export function Projects() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [active, setActive] = useState<string | null>(null);
  const [mediaIndex, setMediaIndex] = useState(0);
  const { startEnquiry } = useEnquiry();

  const ordered = useMemo(() => ORDER.map((r) => projects.find((p) => p.ref === r)!).filter(Boolean), []);
  const list = filter === 'All' ? ordered : ordered.filter((p) => p.kind === filter);
  const project = projects.find((p) => p.ref === active) ?? null;

  const openProject = (ref: string) => {
    setMediaIndex(0);
    setActive(ref);
  };

  return (
    <section id="projects" aria-labelledby="projects-title" className="bg-ink py-24 text-white sm:py-32 lg:py-40">
      <div className="container-x">
        <SectionIntro
          id="projects-title"
          index="02"
          label="Our Projects"
          tone="dark"
          title="Our Completed Projects"
          description="Real homes and spaces finished with AN Industries products."
        />

        <Reveal className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6 lg:mt-16">
          <div role="group" aria-label="Filter projects" className="flex gap-1">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className="border border-white/15 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white/75 transition-colors hover:border-white hover:text-white aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-ink"
              >
                {f}
              </button>
            ))}
          </div>
          <p className="text-sm text-white/50">
            {list.length} projects · <span className="text-white/70">photos &amp; site videos</span>
          </p>
        </Reveal>

        <ul className="mt-8 grid grid-flow-row-dense grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-12 lg:gap-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p, i) => {
              const wide = p.layout === 'wide';
              const hasVideo = p.media.some((x) => x.type === 'video');
              return (
                <m.li
                  key={p.ref}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className={wide ? 'col-span-2 lg:col-span-8' : 'col-span-1 lg:col-span-4'}
                >
                  <button
                    type="button"
                    onClick={() => openProject(p.ref)}
                    className="group block w-full text-left"
                  >
                    <span className={`relative block overflow-hidden bg-graphite ${wide ? 'aspect-[3/2]' : 'aspect-[3/4]'}`}>
                      <Img
                        asset={p.cover}
                        alt={p.coverAlt}
                        sizes={wide ? '(min-width: 1024px) 64vw, 100vw' : '(min-width: 1024px) 31vw, 50vw'}
                        className="h-full w-full object-cover transition-[transform,filter] duration-[1.4s] ease-out group-hover:scale-[1.05]"
                        position={wide ? '50% 50%' : '50% 55%'}
                      />
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/20" />
                      <span className="absolute top-3 left-3 flex gap-1.5 sm:top-4 sm:left-4">
                        <span className="bg-black/55 px-2.5 py-1.5 text-[0.65rem] font-semibold tracking-[0.14em] uppercase backdrop-blur">
                          {p.ref}
                        </span>
                        {hasVideo ? (
                          <span className="flex items-center gap-1 bg-crimson px-2.5 py-1.5 text-[0.65rem] font-semibold tracking-[0.14em] uppercase">
                            <Play className="size-3 fill-current" aria-hidden="true" /> Video
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 bg-black/55 px-2.5 py-1.5 text-[0.65rem] font-semibold tracking-[0.14em] uppercase backdrop-blur">
                            <Images className="size-3" aria-hidden="true" /> {p.media.length}
                          </span>
                        )}
                      </span>
                      <span className="absolute inset-x-0 bottom-0 p-3 sm:p-6">
                        <span className="eyebrow block text-[0.6rem] text-white/60 sm:text-[0.68rem]">{p.kind}</span>
                        <span className="mt-1.5 block text-[0.95rem] leading-snug font-semibold tracking-[-0.01em] sm:text-xl">
                          {p.title}
                        </span>
                        <span className="mt-3 hidden items-center gap-2 text-sm font-semibold text-white/0 transition-colors duration-500 group-hover:text-white sm:flex">
                          View project
                          <span aria-hidden="true" className="h-px w-6 bg-current transition-[width] duration-500 group-hover:w-10" />
                        </span>
                      </span>
                    </span>
                  </button>
                </m.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </div>

      <Lightbox
        open={!!project}
        items={project?.media ?? []}
        index={mediaIndex}
        onIndex={setMediaIndex}
        onClose={() => setActive(null)}
        eyebrow={project ? `${project.ref} · ${project.kind}` : ''}
        title={project?.title ?? ''}
        description={project?.summary}
        actions={
          project && (
            <>
              <a
                href={whatsappUrl(projectEnquiryMessage(project.ref, project.title))}
                target="_blank"
                rel="noopener noreferrer"
                className={btnClass('whatsapp')}
              >
                <WhatsAppIcon /> Enquire About This Design
              </a>
              <button
                type="button"
                className={btnClass('outline-light')}
                onClick={() => {
                  const ref = `${project.ref} · ${project.title}`;
                  setActive(null);
                  window.setTimeout(() => startEnquiry({ reference: ref }), 350);
                }}
              >
                Add to quote form <Arrow />
              </button>
            </>
          )
        }
      />
    </section>
  );
}
