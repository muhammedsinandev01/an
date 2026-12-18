/**
 * ─────────────────────────────────────────────────────────────────────────
 *  AN INDUSTRIES — central business configuration
 * ─────────────────────────────────────────────────────────────────────────
 *  Every piece of contact / business information used by the website, the
 *  structured data (JSON-LD), the sitemap and robots.txt lives here.
 *
 *  SOURCES
 *  - Name, address, products, social handles: project brief.
 *  - Phone numbers, e-mail, "Since 1992", "The Interlock Specialist":
 *    the branded end-card of the company's own videos (Google Drive › VIDEOS).
 *    ► Please confirm these before launch, and confirm which number
 *      is connected to WhatsApp.
 *
 *  Leave a value as `null` when it is unknown. The UI hides anything
 *  that is not provided. Never fill in a guess.
 * ─────────────────────────────────────────────────────────────────────────
 */

export interface Phone {
  /** Shown to visitors */
  display: string;
  /** E.164 format, used for tel: links and schema */
  e164: string;
}

export const site = {
  name: 'AN Industries',
  legalName: 'AN INDUSTRIES',
  tagline: 'Interlock Pavers & Exterior Tiles Manufacturer',
  /** Appears on the company's own branded material. Confirm before launch. */
  established: '1992' as string | null,
  brandLine: 'The Interlock Specialist',

  /**
   * Production URL is NOT stored here: set VITE_SITE_URL in `.env`
   * (see `.env.example`). It is injected at build time into the canonical
   * link, Open Graph tags, sitemap.xml, robots.txt and JSON-LD. This
   * placeholder is used only when VITE_SITE_URL is missing (the build warns).
   */
  defaultUrl: 'https://an-industries-mocha.vercel.app',

  address: {
    street: 'Vellanchira, Panavoor',
    locality: 'Thiruvananthapuram',
    region: 'Kerala',
    postalCode: '695568',
    country: 'IN',
    /** Single-line format for display */
    full: 'Vellanchira, Panavoor, Thiruvananthapuram, Kerala – 695568',
  },

  phones: [
    { display: '+91 96336 50552', e164: '+919633650552' },
    { display: '+91 96450 04696', e164: '+919645004696' },
  ] as Phone[],

  /** Number that receives WhatsApp enquiries (digits only, with country code). */
  whatsapp: '919633650552',

  email: 'anindustriespanavoor@gmail.com' as string | null,

  social: {
    instagram: { handle: '@anindustriespnvr', url: 'https://www.instagram.com/anindustriespnvr/' },
    facebook: { handle: '/anindustriestvm', url: 'https://www.facebook.com/anindustriestvm' },
  },

  /**
   * Google Maps. Replace `directionsUrl` with the exact share link of the
   * Google Business Profile when available. Until then this opens a Maps
   * search for the business name + locality.
   */
  maps: {
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=AN+Industries+Vellanchira+Panavoor+Thiruvananthapuram',
    /** Optional lat/lng for LocalBusiness schema — leave null unless verified. */
    geo: null as { lat: number; lng: number } | null,
  },

  /**
   * Google Business Profile review link. Replace with the profile's
   * "Read reviews" / "Write a review" link when available.
   */
  googleReviewsUrl:
    'https://www.google.com/maps/search/?api=1&query=AN+Industries+Panavoor+Thiruvananthapuram+reviews',

  /** Opening hours are not known. Leave null; the site will not show any. */
  openingHours: null as string | null,

  /** Default pre-filled WhatsApp message (floating button, hero, etc.). */
  whatsappDefaultMessage:
    'Hello AN Industries, I am interested in your interlock pavers and exterior tiles. Please share the available designs and pricing.',

  /**
   * Optional backend / CRM endpoint for the enquiry form. When set
   * (VITE_ENQUIRY_ENDPOINT), the form POSTs JSON there first and still
   * offers WhatsApp. When empty, WhatsApp is the delivery channel.
   */
  enquiryEndpointEnv: 'VITE_ENQUIRY_ENDPOINT',

  areaServed: ['Thiruvananthapuram', 'Kerala'],
} as const;

export type Site = typeof site;
