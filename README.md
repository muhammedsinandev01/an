# AN Industries — Website

Single-page website for **AN Industries**, interlock paver & exterior tile manufacturer,
Vellanchira, Panavoor, Thiruvananthapuram, Kerala – 695568.

**Stack:** React 19 · Vite 8 · TypeScript · Tailwind CSS 4 · Framer Motion (lazy-loaded) · Lucide icons
The production build is **pre-rendered to static HTML** (`scripts/prerender.mjs`), then hydrated, so
search engines and first paint get the full content without waiting for JavaScript.

---

## 1. Quick start

```bash
npm install            # Node 20+ (tested on Node 24)
cp .env.example .env   # then set VITE_SITE_URL to the real domain
npm run dev            # http://localhost:5173
npm run build          # type-check + build + SSR pre-render → dist/
npm run preview        # serve dist/ at http://localhost:4173
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | `tsc` → client build → SSR build → pre-render `dist/index.html` |
| `npm run preview` | Serves the production build locally |
| `npm run optimize:assets` | Re-generates every web image/video from `_drive_raw/` (add `-- --force` to redo existing files) |
| `npm run typecheck` | TypeScript only |

## 2. Where to change things

| What | File |
|---|---|
| **Phone numbers, WhatsApp number, e-mail, address, social links, Maps link, Google Reviews link** | `src/config/site.ts` |
| Production URL (canonical, sitemap, OG, JSON-LD) | `.env` → `VITE_SITE_URL` |
| Optional CRM / backend for the form | `.env` → `VITE_ENQUIRY_ENDPOINT` |
| Products, designs, projects, features | `src/data/content.ts` |
| FAQ (also feeds FAQPage schema) | `src/data/faq.ts` |
| **Genuine Google reviews** | `src/data/content.ts` → `reviews` (empty = shows "See Google Reviews" panel) |
| Colours / fonts / design tokens | `src/styles/index.css` (`@theme`) |
| Structured data | `src/config/schema.ts` |
| Privacy Policy page | `src/config/privacy.ts` |

## 3. Project structure

```
public/
  assets/
    logo/        an-industries-logo.webp/.png (+ light variant)
    projects/    19 photos of two residences   (AVIF + WebP, 640/1080/1600 w)
    sites/       stills from the site videos   (AVIF + WebP, 480/720 w)
    designs/     9 pattern close-ups cropped from site videos (AVIF + WebP)
    videos/      8 site videos (muted H.264, 540×960) + posters + hero loop
    og/          og-image.jpg (1200×630)
  _headers, .htaccess, site.webmanifest, favicons
scripts/
  optimize-assets.mjs   raw Drive assets → optimised web assets + manifest
  prerender.mjs         SSR → static HTML
src/
  components/  Navbar, EnquiryForm, Lightbox, FloatingWhatsApp, Footer, Img, ui, icons
  sections/    Hero, Products (+ Our Designs gallery), Projects, WhyChooseUs, Reviews, FAQ, Contact
  config/      site.ts (business info) · schema.ts (JSON-LD) · privacy.ts
  data/        content.ts · faq.ts · assets.generated.json
  hooks/       useEnquiry (pre-fill form from a design/project) · useScrolled
  utils/       whatsapp.ts · enquiry.ts (validation + delivery) · motion-features.ts
_drive_raw/    original files downloaded from Google Drive (not deployed, git-ignored)
reports/       Lighthouse HTML/JSON reports
```

## 4. Assets — what was found in Google Drive and how it is used

| Drive folder | Contents | Used as |
|---|---|---|
| LOGO | `AN-Industries-Logo-Transparent.png` (181×179, crimson "an" + roof mark) | Nav, footer, favicons. Crimson **#B41E43** sampled from it is the site accent colour. |
| LOGO | `912660778_…n.jfif` (older orange "AN INDUSTRIES – Vellanchira, Panavoor" graphic) | Not used (different, older identity). |
| IMAGES | 21 photos → **19 unique** (`img16`/`img18` are duplicates of `img08`). Two finished residences: one with brick-finish walls, one with stone-clad pillars. Interiors + exteriors. | "Homes" projects AN-P09 and AN-P10. |
| VIDEOS | 8 branded site reels (vertical 720×1280) of interlock paving: residential driveways, a water treatment plant at Kuttimoodu, a commercial forecourt, a temple courtyard, grass-joint slabs, etc. | "Paving sites" projects AN-P01…P08 (video in lightbox), hero image + hero loop, product images, and all 9 "Our Designs" close-ups. |

No stock photography is used anywhere. No product designs were invented: every design tile is a crop of
real paving from the company's own videos, labelled only with what is visible (pattern + colour).

**Video end-card:** the videos end with a branded card showing *"Since 1992"*, *"The Interlock Specialist"*,
phone numbers **96336 50552 / 96450 04696** and **anindustriespanavoor@gmail.com**. These are the source of the
contact details in `site.ts`, so they come from the company's own material. Please still confirm them (see §8).

Videos were exported **without audio** (reels can carry licensed music, and it keeps files small).

## 5. Conversion features

- **WhatsApp everywhere**: the hero, products, every design ("Enquire about this design" includes the design ref,
  e.g. `AN-D03`), every project ("Enquire About This Design" includes the project ref, e.g. `AN-P03`), FAQ,
  contact section, footer, mobile menu, and the floating button (appears after the hero, respects safe-area insets).
- **Enquiry form**: Full Name, Mobile Number, Location, Product Required (Interlock Pavers / Exterior Tiles / Not Sure).
  - Validation with inline errors and focus on the first invalid field; Indian mobile numbers accept
    `98765 43210`, `+91…`, `091…` and `0…` and must be 10 digits starting 6–9.
  - Double-submit protection.
  - **No fake submission.** With no backend, it opens WhatsApp with every detail (plus any design/project
    reference) pre-filled, and the success screen tells the visitor to press send.
  - **Backend-ready:** set `VITE_ENQUIRY_ENDPOINT` and the form POSTs JSON
    (`name, mobile, location, product, reference, source, submittedAt`) there first, with WhatsApp as a fallback.
    Works with Google Apps Script, Formspree, a serverless function, or a CRM webhook.
- **"Add to quote form"** in any lightbox carries the design/project reference into the form.
- **Call Now** links use `tel:` with the configured numbers.

## 6. SEO implementation

- Title / meta description exactly as briefed; canonical; `robots` meta; `en-IN` language.
- Open Graph + Twitter `summary_large_image` with a 1200×630 image built from real site stills.
- **JSON-LD** (`@graph`): `Organization`, `HomeAndConstructionBusiness` (a LocalBusiness subtype) with address,
  phones, e-mail, area served and Maps link, `WebSite`, two `Product` entries (Interlock Pavers, Exterior Tiles) and `FAQPage`.
  It contains **no ratings, no opening hours and no geo-coordinates**, because none were provided.
- Heading structure: one H1 + the six briefed H2s in order.
- Descriptive alt text on every image (using the briefed patterns: "Interlock pavers in Thiruvananthapuram by
  AN Industries", "Car porch interlock tiles at a home in Trivandrum", "[Design] interlock paver design in [colour]"…).
- `sitemap.xml` (with image), `robots.txt`, `llms.txt`, and `privacy-policy.html` are generated at build time from the config.
- Pre-rendered HTML, so the content is indexable without JavaScript. FAQ answers stay in the DOM while collapsed.
- Internal anchor navigation (`#products`, `#designs`, `#projects`, `#about`, `#reviews`, `#faq`, `#contact`).

> Google now shows FAQ rich results only for authoritative government/health sites, and Product rich results need
> price/offer data. The markup is valid and helps understanding, but rich snippets for these are not expected.

## 7. Performance & accessibility

- AVIF → WebP `<picture>` with `srcset`/`sizes`, explicit width/height (no layout shift), lazy-loading below the fold.
- Hero still is preloaded with `fetchpriority="high"`. The hero video loop loads only on desktop, after `load`, and
  never under reduced-motion or Save-Data.
- Hero entrance animations are transform-only, so the H1 and image count as LCP on first paint.
- Self-hosted Manrope variable font (latin subset), `font-display: swap`, metric-matched fallback.
- Framer Motion features are code-split and load after first render.
- `prefers-reduced-motion` respected (CSS + `MotionConfig reducedMotion="user"`).
- Keyboard: skip link, visible focus rings, Escape closes menus/lightbox, arrow keys page the lightbox, focus is trapped in dialogs and restored afterwards.

### Lighthouse (Lighthouse 13.8, `npm run preview`, local, Dec 2026)

| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| **Mobile** (simulated Moto G / slow 4G) | **98** | **100** | **100** | **100** |
| **Desktop** | **100** | **100** | **100** | **100** |

Mobile: FCP 0.9 s · LCP 0.9 s · TBT 150 ms · CLS 0.015 · Speed Index 1.4 s
Desktop: FCP 0.3 s · LCP 0.4 s · TBT 0 ms · CLS 0 · Speed Index 0.5 s

Full reports are in `reports/lighthouse-mobile.report.html` and `reports/lighthouse-desktop.report.html`.
These are local measurements. Re-run on the live domain, because the host's compression, HTTP/2 and CDN affect the results.

### Tested manually

Desktop 1440, laptop 1024, tablet 768 and mobile 375 widths, plus:

- Sticky/transparent nav, active-section underline, mobile menu (open/close/scroll lock).
- Design filters and lightbox (arrows, keyboard, swipe).
- Project lightbox with video playback.
- Pre-filled WhatsApp design/project messages.
- "Add to quote form" pre-fill.
- Form validation: empty fields, invalid mobile, valid submit, double click.
- FAQ accordion.
- No horizontal overflow at any width, and no console errors or hydration warnings.

## 8. Deployment

Build output is a static site in `dist/` (≈37 MB, mostly videos and responsive image sets; each visitor downloads only what they view).

1. Set `VITE_SITE_URL=https://your-domain` in `.env` (or in the host's environment variables). The build warns if it is missing.
2. `npm run build`
3. Upload / deploy `dist/`:
   - **Netlify / Cloudflare Pages**: build command `npm run build`, publish directory `dist`. `_headers` sets caching and security headers.
   - **Vercel**: framework "Vite", output `dist`. `vercel.json` sets the headers.
   - **Hostinger / cPanel / any Apache host**: upload the contents of `dist/` (including the hidden `.htaccess`) to `public_html/`.
4. Submit `https://your-domain/sitemap.xml` in Google Search Console, and link the site from the Google Business Profile.

Caching: hashed JS/CSS/fonts live in `/static/` (cached 1 year, immutable). Media in `/assets/` is cached 30 days.
If you replace a photo or video, give the new file a new name.

## 9. Missing information & items to confirm before launch

| # | Item | Status / where to set |
|---|---|---|
| 1 | **Production domain** | Not provided. Canonical, sitemap and OG currently use `https://www.example.com` → set `VITE_SITE_URL`. |
| 2 | **WhatsApp number** | Set to **+91 96336 50552** (first number on the video end-card). Confirm it is on WhatsApp → `site.whatsapp`. |
| 3 | **Phone numbers & e-mail** | Taken from the company's video end-card. Please confirm → `site.phones`, `site.email`. |
| 4 | **"Since 1992"** | Shown in the nav, About block and `foundingDate`, sourced from the end-card. Set `site.established = null` to hide it. |
| 5 | **Google Business Profile link** | Not provided. "See Google Reviews" and "Get Directions" currently open a Google Maps *search* for the business → replace `googleReviewsUrl` and `maps.directionsUrl` with the profile's own links. |
| 6 | **Genuine Google reviews** | None available, so none are shown. Add verified reviews to `reviews` in `content.ts`. |
| 7 | **Map coordinates** | Not provided → `site.maps.geo` (adds GeoCoordinates to schema). |
| 8 | **Official design catalogue** | Not in Drive. The 9 designs are crops from site videos with descriptive labels (`AN-D01`…`AN-D09`). Replace with catalogue names/codes and clean product photos when available. |
| 9 | **Which products appear in the two residence photo sets** | The 19 photos in IMAGES show finished homes but no paving. Please confirm which AN products were used there (or remove those projects). |
| 10 | **Interlock vs exterior tile in the site videos** | "Exterior Tiles" uses the grass-joint square slab footage, the closest match. Confirm or supply exterior-tile photos. |
| 11 | **Project locations / names** | Only the Kuttimoodu water treatment plant is identifiable (signboard in the video). Other projects are described by type only. |
| 12 | **Manufacturing unit photos / video** | None in Drive. The `manufacturing/` slot is unused. Factory photos would strengthen "Local Manufacturer". |
| 13 | **Higher-resolution logo (SVG or ≥ 1000 px)** | Only a 181 px PNG exists. It is sharp at nav size but not suitable for large print or OG use. |
| 14 | **Opening hours** | Not provided, so none are shown or marked up. |
| 15 | **Instagram / Facebook URLs** | Built from the handles given (`instagram.com/anindustriespnvr`, `facebook.com/anindustriestvm`). Please confirm. |
| 16 | **Privacy Policy** | A plain-language policy is included. Have it reviewed if you add analytics or a CRM. |
