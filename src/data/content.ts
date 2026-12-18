/**
 * Website content. All imagery references real AN Industries assets
 * produced by `scripts/optimize-assets.mjs` (see assets.generated.json).
 */
import manifest from './assets.generated.json';

export interface ImageAsset {
  /** Path prefix without width/extension, e.g. /assets/projects/foo */
  base: string;
  widths: number[];
  w: number;
  h: number;
}

type ManifestEntry = { name: string; widths: number[]; w: number; h: number };

const fromManifest = (folder: string, e: ManifestEntry): ImageAsset => ({
  base: `/assets/${folder}/${e.name}`,
  widths: e.widths,
  w: e.w,
  h: e.h,
});

const photo = (name: keyof typeof manifest.photos) => fromManifest('projects', manifest.photos[name]);
const design = (name: keyof typeof manifest.designs) => fromManifest('designs', manifest.designs[name]);
type VideoKey = keyof typeof manifest.videos;
const still = (video: VideoKey, index = 0) => fromManifest('sites', manifest.videos[video].stills[index]);
const video = (key: VideoKey) => manifest.videos[key];

/* ───────────────────────── Navigation ───────────────────────── */
export const nav = [
  { label: 'Home', href: '#top' },
  { label: 'Products & Designs', href: '#products' },
  { label: 'Our Projects', href: '#projects' },
  { label: 'About Us', href: '#about' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

/* ───────────────────────── Process ─────────────────────────
 * The first three steps are 3D illustrations (labelled as such on the page); the rest are site photos. */
export interface ProcessStep {
  name: string;
  text: string;
  img: string;
  kind: 'render' | 'photo';
  alt: string;
}
export const processSteps: ProcessStep[] = [
  {
    name: 'Mix',
    text: 'Cement, sand, stone aggregate and colour pigment are brought together in one mix.',
    img: 'process-mix',
    kind: 'render',
    alt: 'Illustration of aggregate, sand and red pigment ready for mixing',
  },
  {
    name: 'Mould',
    text: 'The mix fills a shaped mould. The mould gives each block its slate face, its edges and its scored joint.',
    img: 'process-mould',
    kind: 'render',
    alt: 'Illustration of a steel mould lifting away from a new paver',
  },
  {
    name: 'Cure',
    text: 'New blocks are stacked and left to harden before they go out to site.',
    img: 'process-cure',
    kind: 'render',
    alt: 'Illustration of stacked pavers curing on a pallet',
  },
  {
    name: 'Prepare the base',
    text: 'On site, the ground is levelled and a bed of crushed stone is spread over it.',
    img: 'base',
    kind: 'photo',
    alt: 'Crushed stone base being spread in front of a home, with pavers stacked alongside',
  },
  {
    name: 'Lay',
    text: 'Blocks are set by hand, one against the next, and tapped level.',
    img: 'grass-laying',
    kind: 'photo',
    alt: 'A craftsman tapping slabs into place, with grass strips set between them',
  },
  {
    name: 'Polish',
    text: 'The finished surface is polished by hand to bring up its colour.',
    img: 'polish',
    kind: 'photo',
    alt: 'A hand polishing a slate-faced paver, turning it from grey to deep charcoal',
  },
];

/* ───────────────────────── Applications ───────────────────────── */
export const applications = [
  {
    name: 'Courtyards',
    text: 'An even, hard-wearing surface around the home.',
    img: 'villa-verandah',
    alt: 'Charcoal pavers meeting the verandah of a traditional home in Thiruvananthapuram',
  },
  {
    name: 'Car porches',
    text: 'Pattern and grip where the car comes in.',
    img: 'home-porch',
    alt: 'Large slate-faced slabs leading into a covered car porch',
  },
  {
    name: 'Driveways',
    text: 'One continuous surface from gate to door.',
    img: 'driveway-slab',
    alt: 'A paved driveway curving between trees towards a house',
  },
  {
    name: 'Temples and institutions',
    text: 'Wide open grounds, laid in a steady pattern.',
    img: 'temple-wide',
    alt: 'Grey paving with red accent blocks across temple grounds',
  },
  {
    name: 'Commercial forecourts',
    text: 'Clear lines and colour in front of the building.',
    img: 'forecourt',
    alt: 'Charcoal paving with red and white lines in front of a glass-fronted commercial building',
  },
];

/* ───────────────────────── Products ───────────────────────── */
export type ProductId = 'Interlock Pavers' | 'Exterior Tiles';

export const products: {
  id: ProductId;
  index: string;
  title: string;
  description: string;
  idealFor: string[];
  image: ImageAsset;
  alt: string;
}[] = [
  {
    id: 'Interlock Pavers',
    index: '01',
    title: 'Interlock Pavers',
    description: 'Neat, interlocking blocks in a choice of patterns and colours.',
    idealFor: ['Car porches', 'Courtyards', 'Driveways', 'Walkways', 'Parking areas'],
    image: still('commercial-red-white', 2),
    alt: 'Interlock pavers in Thiruvananthapuram by AN Industries — charcoal rectangular pavers with red and white accent dashes',
  },
  {
    id: 'Exterior Tiles',
    index: '02',
    title: 'Exterior Tiles',
    description: 'Outdoor tiles that give open spaces a clean, finished look.',
    idealFor: ['Homes', 'Shops', 'Commercial buildings'],
    image: still('grass-joint-slabs', 0),
    alt: 'Exterior tiles for a residential outdoor space in Trivandrum — square grey slabs with grass joints',
  },
];

/* ───────────────────────── Designs ─────────────────────────
 * Close-ups cropped from AN Industries' own site videos.
 * Labels describe the visible pattern and colour only; replace with
 * catalogue names/codes when the official catalogue is available.
 */
export type DesignShape = 'Rectangular' | 'Square & slab';

export interface Design {
  ref: string;
  label: string;
  shape: DesignShape;
  colours: string;
  image: ImageAsset;
}

export const designs: Design[] = [
  { ref: 'AN-D01', label: 'Rectangular', shape: 'Rectangular', colours: 'Charcoal', image: design('rectangle-charcoal-driveway') },
  { ref: 'AN-D02', label: 'Rectangular, accent dashes', shape: 'Rectangular', colours: 'Charcoal with red & white', image: design('rectangle-charcoal-red-white') },
  { ref: 'AN-D03', label: 'Square slab, grass joints', shape: 'Square & slab', colours: 'Grey', image: design('square-slab-grass-joint') },
  { ref: 'AN-D04', label: 'Stone-finish rectangular', shape: 'Rectangular', colours: 'Charcoal, polished', image: design('stone-finish-rectangle-charcoal') },
  { ref: 'AN-D05', label: 'Rectangular, stepped pattern', shape: 'Rectangular', colours: 'White, grey & charcoal', image: design('chequer-black-white') },
  { ref: 'AN-D06', label: 'Rectangular, accent blocks', shape: 'Rectangular', colours: 'Grey with red', image: design('rectangle-grey-red-accent') },
];

export const designAlt = (d: Design) => `${d.label} interlock paver design in ${d.colours.toLowerCase()} by AN Industries`;

/* ───────────────────────── Projects ───────────────────────── */
export type ProjectKind = 'Paving sites' | 'Homes';

export interface ProjectMedia {
  type: 'image' | 'video';
  image: ImageAsset;
  alt: string;
  /** For videos */
  src?: string;
  poster?: string;
}

export interface Project {
  ref: string;
  title: string;
  kind: ProjectKind;
  summary: string;
  cover: ImageAsset;
  coverAlt: string;
  /** grid footprint on desktop */
  layout: 'tall' | 'wide' | 'square';
  media: ProjectMedia[];
}

const videoMedia = (key: VideoKey, coverIndex: number, alt: string): ProjectMedia => ({
  type: 'video',
  image: still(key, coverIndex),
  alt,
  src: video(key).video,
  poster: video(key).poster,
});

const stillMedia = (key: VideoKey, i: number, alt: string): ProjectMedia => ({ type: 'image', image: still(key, i), alt });

export const projects: Project[] = [
  {
    ref: 'AN-P01',
    title: 'Residential driveway, charcoal rectangular',
    kind: 'Paving sites',
    summary: 'From bare earth to a finished charcoal driveway wrapping the home.',
    cover: still('driveway-charcoal', 1),
    coverAlt: 'Completed interlock driveway project, Thiruvananthapuram — charcoal rectangular pavers',
    layout: 'tall',
    media: [
      videoMedia('driveway-charcoal', 1, 'Video: charcoal interlock driveway, before and after'),
      stillMedia('driveway-charcoal', 0, 'Before: the site prepared for paving'),
    ],
  },
  {
    ref: 'AN-P02',
    title: 'Commercial forecourt, red & white accents',
    kind: 'Paving sites',
    summary: 'Charcoal pavers with red and white dashes to mark out a commercial frontage.',
    cover: still('commercial-red-white', 1),
    coverAlt: 'Commercial building forecourt paved with charcoal interlock and red and white accents',
    layout: 'tall',
    media: [
      videoMedia('commercial-red-white', 1, 'Video: commercial forecourt paving from site preparation to finish'),
      stillMedia('commercial-red-white', 0, 'Interlock pavers being laid at a commercial site'),
      stillMedia('commercial-red-white', 2, 'Red and white accent dashes in charcoal interlock'),
      stillMedia('commercial-red-white', 3, 'Finished commercial forecourt with accent pattern'),
    ],
  },
  {
    ref: 'AN-P03',
    title: 'Courtyard, square slabs with grass joints',
    kind: 'Paving sites',
    summary: 'Large grey slabs set on a grid with grass joints for a soft, open courtyard.',
    cover: still('grass-joint-slabs', 0),
    coverAlt: 'Courtyard paving tiles project by AN Industries — square grey slabs with grass joints',
    layout: 'tall',
    media: [
      videoMedia('grass-joint-slabs', 0, 'Video: square slab courtyard with grass joints'),
      stillMedia('grass-joint-slabs', 1, 'Close view of square slabs with grass joints'),
    ],
  },
  {
    ref: 'AN-P04',
    title: 'Temple courtyard, grey with red accents',
    kind: 'Paving sites',
    summary: 'Grey rectangular pavers lifted with red accent blocks around a temple.',
    cover: still('temple-courtyard', 1),
    coverAlt: 'Temple courtyard paved with grey interlock and red accent blocks',
    layout: 'tall',
    media: [
      videoMedia('temple-courtyard', 1, 'Video: temple courtyard interlock paving'),
      stillMedia('temple-courtyard', 0, 'Grey interlock with red accent blocks, close view'),
    ],
  },
  {
    ref: 'AN-P05',
    title: 'Home frontage, stone-finish charcoal',
    kind: 'Paving sites',
    summary: 'Stone-finish rectangular pavers, polished on site for a deep charcoal tone.',
    cover: still('stone-finish-polishing', 1),
    coverAlt: 'Car porch interlock tiles at a home in Trivandrum — stone-finish charcoal pavers',
    layout: 'tall',
    media: [
      videoMedia('stone-finish-polishing', 1, 'Video: stone-finish interlock being polished'),
      stillMedia('stone-finish-polishing', 0, 'Interlock polishing in progress'),
    ],
  },
  {
    ref: 'AN-P06',
    title: 'Covered terrace, stepped pattern',
    kind: 'Paving sites',
    summary: 'White, grey and charcoal blocks in a stepped pattern under a canopy.',
    cover: still('canopy-chequer', 0),
    coverAlt: 'Exterior tiles in a stepped white, grey and charcoal pattern under a canopy',
    layout: 'tall',
    media: [
      videoMedia('canopy-chequer', 0, 'Video: covered terrace paving and the groundwork beneath it'),
      { type: 'image', image: design('chequer-black-white'), alt: 'Stepped pattern in white, grey and charcoal blocks' },
      stillMedia('canopy-chequer', 1, 'Base preparation before laying'),
    ],
  },
  {
    ref: 'AN-P07',
    title: 'Courtyard home, charcoal paving',
    kind: 'Paving sites',
    summary: 'A wide charcoal courtyard around a traditional red-roofed home.',
    cover: still('courtyard-red-roof', 0),
    coverAlt: 'Charcoal interlock courtyard around a red-roofed home in Thiruvananthapuram',
    layout: 'tall',
    media: [
      videoMedia('courtyard-red-roof', 0, 'Video: charcoal interlock courtyard, before and after'),
      stillMedia('courtyard-red-roof', 1, 'The paved courtyard seen from the veranda'),
    ],
  },
  {
    ref: 'AN-P08',
    title: 'Residence with brick-finish walls',
    kind: 'Homes',
    summary: 'A finished home photographed inside and out.',
    cover: photo('residence-brick-exterior'),
    coverAlt: 'Front elevation of a finished residence with brick-finish walls and tiled roof',
    layout: 'wide',
    media: [
      { type: 'image', image: photo('residence-brick-exterior'), alt: 'Front elevation of the residence' },
      { type: 'image', image: photo('residence-brick-courtyard'), alt: 'Sit-out and garden of the residence' },
      { type: 'image', image: photo('residence-brick-living'), alt: 'Living room with brick-finish walls' },
      { type: 'image', image: photo('residence-brick-sitout'), alt: 'Living space opening onto the sit-out through timber shutters' },
      { type: 'image', image: photo('residence-brick-lounge'), alt: 'Lounge with timber shutters and brick-finish walls' },
      { type: 'image', image: photo('residence-brick-dining'), alt: 'Dining area and staircase' },
      { type: 'image', image: photo('residence-brick-shutters'), alt: 'Living room seen through timber shutters' },
      { type: 'image', image: photo('residence-brick-stair'), alt: 'Staircase with brick-finish walls' },
      { type: 'image', image: photo('residence-brick-wall'), alt: 'Brick-finish feature wall in the living room' },
    ],
  },
  {
    ref: 'AN-P09',
    title: 'Residence with stone-clad pillars',
    kind: 'Homes',
    summary: 'A Kerala-style home with stone-clad pillars, courtyard and compound wall.',
    cover: photo('residence-stone-front'),
    coverAlt: 'Kerala-style residence with stone-clad pillars and tiled roof',
    layout: 'wide',
    media: [
      { type: 'image', image: photo('residence-stone-front'), alt: 'Front of the residence with stone-clad pillars' },
      { type: 'image', image: photo('residence-stone-elevation'), alt: 'Side elevation of the residence' },
      { type: 'image', image: photo('residence-stone-gate'), alt: 'Compound wall and gate' },
      { type: 'image', image: photo('residence-stone-entrance'), alt: 'Entrance with stone-clad pillars and carved door' },
      { type: 'image', image: photo('residence-stone-courtyard'), alt: 'Central courtyard with stone-clad columns' },
      { type: 'image', image: photo('residence-stone-nadumuttam'), alt: 'Open-to-sky courtyard with traditional lamp' },
      { type: 'image', image: photo('residence-stone-hall'), alt: 'Hall with coffered timber ceiling' },
      { type: 'image', image: photo('residence-stone-ceiling'), alt: 'Coffered timber ceiling detail' },
      { type: 'image', image: photo('residence-stone-kitchen'), alt: 'Kitchen with mosaic tile backsplash' },
      { type: 'image', image: photo('residence-stone-kitchen-2'), alt: 'Kitchen cabinetry and mosaic tiles' },
    ],
  },
];

/* ───────────────────────── Why choose ───────────────────────── */
export const features = [
  { title: 'Local Manufacturer', body: 'Produced at our own unit in Panavoor.', icon: 'factory' },
  { title: 'Variety of Designs & Colours', body: 'Patterns to suit every home and outdoor space.', icon: 'grid' },
  {
    title: 'Proven Through Real Projects',
    body: 'Our products are already in use at finished homes across the region.',
    icon: 'home',
  },
  { title: 'Direct from the Manufacturer', body: 'Speak directly to the people who make your tiles.', icon: 'handshake' },
] as const;

export const aboutImage = {
  image: still('commercial-red-white', 0),
  alt: 'Interlock pavers being laid at a site in Thiruvananthapuram',
};

/* ───────────────────────── Reviews ─────────────────────────
 * Add ONLY genuine, verified Google reviews here (copy exactly, with the
 * reviewer's display name and star rating as shown on Google). While this
 * list is empty the section shows a link to the Google Business Profile.
 */
export interface Review {
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  /** e.g. "3 months ago" or an ISO date, as shown on Google */
  when?: string;
}
export const reviews: Review[] = [];
