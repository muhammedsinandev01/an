import { AnimatePresence, m } from 'framer-motion';
import { Images, Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Img } from '../components/Img';
import { Lightbox } from '../components/Lightbox';
import { WhatsAppIcon } from '../components/icons';
import { PaverBand } from '../components/paving';
import { Arrow, Reveal, SectionIntro, btnClass } from '../components/ui';
import { projects, type ProjectKind } from '../data/content';
import { useEnquiry } from '../hooks/useEnquiry';
import { projectEnquiryMessage, whatsappUrl } from '../utils/whatsapp';

/** Editorial order: rows of three tall paving sites interleaved with wide + tall rows. */
const ORDER = ['AN-P01', 'AN-P02', 'AN-P03', 'AN-P08', 'AN-P04', 'AN-P05', 'AN-P07', 'AN-P09', 'AN-P06'];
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
    <section id="projects" aria-labelledby="projects-title" className="bg-ink text-white">
      <PaverBand recipe={{ pattern: 'zigzag', base: 'grey', accent: 'band' }} rows={5} className="h-20 sm:h-24" reverse />
      <div className="container-x py-24 sm:py-32 lg:py-36">
        <SectionIntro
          id="projects-title"
          tone="dark"
          title="Our Completed Projects"
          description="Real homes and spaces finished with AN Industries products."
        />

        <Reveal className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4 lg:mt-16">
          <div role="group" aria-label="Filter projects" className="flex gap-1">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className="relative px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-white/60 transition-colors hover:text-white aria-pressed:text-white"
              >
                {f}
                {filter === f && (
                  <m.span
                    layoutId="project-filter"
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0 h-[3px] bg-crimson"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
              </button>
            ))}
          </div>
          <p className="label text-white/50">
            {list.length} projects · photos &amp; site videos
          </p>
        </Reveal>

        <ul className="mt-8 grid grid-flow-row-dense grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-12 lg:gap-x-5 lg:gap-y-12">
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
                        sizes={wide ? '(min-width: 1024px) 92vw, 145vw' : '(min-width: 1024px) 31vw, 50vw'}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        position={wide ? '50% 50%' : '50% 55%'}
                      />
                      <span className="absolute top-2.5 left-2.5 flex">
                        {hasVideo ? (
                          <span className="glass-dark label flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-[0.62rem] text-white">
                            <Play className="size-3 fill-crimson text-crimson" aria-hidden="true" /> Site video
                          </span>
                        ) : (
                          <span className="glass-dark label flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-[0.62rem] text-white">
                            <Images className="size-3" aria-hidden="true" /> {p.media.length} photos
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="mt-3 flex items-baseline justify-between gap-3 border-t border-white/15 pt-2.5">
                      <span className="label text-white/50">{p.ref}</span>
                      <span className="label text-[0.62rem] text-white/40">{p.kind}</span>
                    </span>
                    <span className="mt-1.5 block text-[0.95rem] leading-snug font-semibold group-hover:underline sm:text-xl">
                      {p.title}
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
