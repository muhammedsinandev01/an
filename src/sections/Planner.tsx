import { Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Img } from '../components/Img';
import { WhatsAppIcon } from '../components/icons';
import { PAVER_COLOURS, PaverField, type AccentId, type ColourId, type PatternId, type Recipe } from '../components/paving';
import { Arrow, ButtonLink, Reveal, SplitText, btnClass } from '../components/ui';
import { designs, type Design } from '../data/content';
import { useEnquiry } from '../hooks/useEnquiry';
import { whatsappUrl } from '../utils/whatsapp';

const PATTERNS: { id: PatternId; label: string }[] = [
  { id: 'rectangular', label: 'Rectangular' },
  { id: 'zigzag', label: 'Zig-zag' },
  { id: 'square', label: 'Square slab' },
  { id: 'stepped', label: 'Stepped three-tone' },
];
const BASES: ColourId[] = ['charcoal', 'grey', 'lightgrey'];
const ACCENTS: { id: AccentId; label: string }[] = [
  { id: 'none', label: 'Plain' },
  { id: 'red', label: 'Red dashes' },
  { id: 'white', label: 'White dashes' },
  { id: 'band', label: 'Contrast band' },
];

/** The laid design (real site photo) closest to the chosen layout. */
function closestDesign(r: Recipe): Design | undefined {
  const byRef = (ref: string) => designs.find((d) => d.ref === ref);
  if (r.pattern === 'stepped') return byRef('AN-D05');
  if (r.pattern === 'square') return byRef('AN-D03');
  if (r.pattern === 'zigzag') return undefined; // no sharp site photo of zig-zag yet
  if (r.accent === 'red') return byRef(r.base === 'charcoal' ? 'AN-D02' : 'AN-D06');
  if (r.accent === 'white') return byRef('AN-D02');
  return byRef(r.base === 'charcoal' ? 'AN-D01' : 'AN-D04');
}

function describe(r: Recipe) {
  const p = PATTERNS.find((x) => x.id === r.pattern)!.label;
  if (r.pattern === 'stepped') return `${p} (white, grey & charcoal)`;
  const base = PAVER_COLOURS[r.base].label.toLowerCase();
  if (r.pattern === 'square') return `${p}, ${base}, grass joints`;
  const accent = r.accent === 'none' ? '' : `, ${ACCENTS.find((a) => a.id === r.accent)!.label.toLowerCase()}`;
  return `${p}, ${base}${accent}`;
}

function OptionButton({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`flex items-center gap-2.5 rounded-[3px] border px-3 py-2.5 text-left text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
        active ? 'border-white bg-white text-ink' : 'border-white/20 text-white/80 hover:border-white/60 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

export function Planner() {
  const [recipe, setRecipe] = useState<Recipe>({ pattern: 'rectangular', base: 'charcoal', accent: 'red' });
  const [view, setView] = useState<'ground' | 'plan'>('ground');
  const { startEnquiry } = useEnquiry();

  const set = (patch: Partial<Recipe>) => setRecipe((r) => ({ ...r, ...patch }));
  const key = `${recipe.pattern}-${recipe.base}-${recipe.accent}`;
  const summary = describe(recipe);
  const match = useMemo(() => closestDesign(recipe), [recipe]);
  const colourLocked = recipe.pattern === 'stepped';
  const accentLocked = recipe.pattern === 'stepped' || recipe.pattern === 'square';

  return (
    <section id="planner" aria-labelledby="planner-title" className="bg-charcoal py-24 text-white sm:py-32">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-14">
        {/* controls */}
        <div className="lg:col-span-5 xl:col-span-4">
          <Reveal>
            <h2 id="planner-title" className="display text-balance text-[2.3rem] sm:text-5xl">
              <SplitText text="Plan your paving" />
            </h2>
            <p className="mt-5 max-w-md text-pretty text-white/65">
              Try our laying patterns and colours before you visit. Pick a layout, then send it with your enquiry.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-8">
            <fieldset>
              <legend className="label mb-3 text-white/50">1 · Pattern</legend>
              <div className="grid grid-cols-2 gap-2">
                {PATTERNS.map((p) => (
                  <OptionButton key={p.id} active={recipe.pattern === p.id} onClick={() => set({ pattern: p.id })}>
                    <PaverField
                      recipe={{ pattern: p.id, base: 'grey', accent: 'none' }}
                      cols={2}
                      rows={4}
                      className="size-7 shrink-0"
                    />
                    {p.label}
                  </OptionButton>
                ))}
              </div>
            </fieldset>

            <fieldset disabled={colourLocked}>
              <legend className="label mb-3 text-white/50">2 · Colour</legend>
              <div className="flex flex-wrap gap-2">
                {BASES.map((c) => (
                  <OptionButton key={c} active={!colourLocked && recipe.base === c} disabled={colourLocked} onClick={() => set({ base: c })}>
                    <span className="size-4 shrink-0 ring-1 ring-black/20" style={{ background: PAVER_COLOURS[c].hex }} />
                    {PAVER_COLOURS[c].label}
                  </OptionButton>
                ))}
              </div>
            </fieldset>

            <fieldset disabled={accentLocked}>
              <legend className="label mb-3 text-white/50">3 · Accent</legend>
              <div className="flex flex-wrap gap-2">
                {ACCENTS.map((a) => (
                  <OptionButton
                    key={a.id}
                    active={!accentLocked && recipe.accent === a.id}
                    disabled={accentLocked}
                    onClick={() => set({ accent: a.id })}
                  >
                    {a.label}
                  </OptionButton>
                ))}
              </div>
            </fieldset>
          </div>
        </div>

        {/* preview */}
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#1f2022] [perspective:900px]">
            <div className="glass-dark absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-3 rounded-[3px] py-2 pr-2 pl-4">
              <p className="label text-white/85" aria-live="polite">
                {summary}
              </p>
              <div role="group" aria-label="Preview angle" className="flex shrink-0 text-sm">
                {(['ground', 'plan'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                    className="label rounded-[2px] px-2.5 py-1.5 text-white/60 transition-colors hover:text-white aria-pressed:bg-white aria-pressed:text-ink"
                  >
                    {v === 'ground' ? 'Ground view' : 'Top view'}
                  </button>
                ))}
              </div>
            </div>
            {view === 'ground' ? (
              <div className="absolute inset-[-150%_-90%_0_-90%] origin-bottom [transform:rotateX(60deg)]">
                <PaverField recipe={recipe} cols={28} rows={44} animate animKey={key} className="h-full w-full" />
              </div>
            ) : (
              <PaverField recipe={recipe} cols={12} rows={18} animate animKey={key} className="absolute inset-0 h-full w-full" />
            )}
            {view === 'ground' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[55%] bg-[linear-gradient(180deg,#1f2022_0%,#1f2022_30%,transparent_100%)]"
              />
            )}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_auto] sm:items-end">
            {match ? (
              <a href="#designs" className="group flex items-center gap-4">
                <span className="relative size-20 shrink-0 overflow-hidden bg-graphite">
                  <Img asset={match.image} alt="" sizes="80px" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                </span>
                <span className="text-sm">
                  <span className="label block text-white/50">Closest design laid on site · {match.ref}</span>
                  <span className="mt-1 block font-semibold text-white group-hover:underline">
                    {match.label} — {match.colours}
                  </span>
                </span>
              </a>
            ) : (
              <p className="max-w-xs text-sm leading-relaxed text-white/60">
                No site photo of this pattern here yet. Ask us on WhatsApp for pictures of recent work.
              </p>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() =>
                  startEnquiry({
                    product: recipe.pattern === 'square' ? 'Exterior Tiles' : 'Interlock Pavers',
                    reference: `Pattern planner · ${summary}`,
                  })
                }
                className={btnClass('primary')}
              >
                Enquire with this layout <Arrow />
              </button>
              <ButtonLink
                href={whatsappUrl(
                  `Hello AN Industries, I planned this layout on your website:\n\n• ${summary}\n\nPlease share the rate, available colours and a sample.`,
                )}
                external
                variant="outline-light"
              >
                <WhatsAppIcon className="size-5 text-[#25D366]" /> Send on WhatsApp
              </ButtonLink>
            </div>
          </div>

          <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-white/45">
            <Info className="mt-px size-3.5 shrink-0" aria-hidden="true" />
            Illustration only. Block shapes are simplified and real shades vary with batch and light — ask us for a sample
            before you order.
          </p>
        </div>
      </div>
    </section>
  );
}
