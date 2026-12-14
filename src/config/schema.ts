/**
 * Builds the JSON-LD structured data injected into index.html at build time.
 * Only facts present in `site.ts` are emitted — no ratings, no hours,
 * no invented coordinates.
 */
import { site } from './site.ts';
import { faqs } from '../data/faq.ts';

export function buildJsonLd(siteUrl: string) {
  const orgId = `${siteUrl}/#organization`;
  const logo = `${siteUrl}/assets/logo/an-industries-logo.png`;
  const image = `${siteUrl}/assets/og/og-image.jpg`;
  const sameAs = [site.social.instagram.url, site.social.facebook.url];

  const address = {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  };

  const organization = {
    '@type': 'Organization',
    '@id': orgId,
    name: site.name,
    legalName: site.legalName,
    url: siteUrl,
    logo,
    sameAs,
    ...(site.established ? { foundingDate: site.established } : {}),
    ...(site.email ? { email: site.email } : {}),
    contactPoint: site.phones.map((p) => ({
      '@type': 'ContactPoint',
      telephone: p.e164,
      contactType: 'sales',
      areaServed: 'IN',
      availableLanguage: ['en', 'ml'],
    })),
  };

  const localBusiness = {
    '@type': 'HomeAndConstructionBusiness',
    '@id': `${siteUrl}/#localbusiness`,
    name: site.name,
    description:
      'Manufacturer and supplier of interlock pavers and exterior tiles in Vellanchira, Panavoor, Thiruvananthapuram, Kerala.',
    url: siteUrl,
    image,
    logo,
    telephone: site.phones[0]?.e164,
    ...(site.email ? { email: site.email } : {}),
    address,
    ...(site.maps.geo
      ? { geo: { '@type': 'GeoCoordinates', latitude: site.maps.geo.lat, longitude: site.maps.geo.lng } }
      : {}),
    hasMap: site.maps.directionsUrl,
    areaServed: site.areaServed.map((name) => ({ '@type': 'AdministrativeArea', name })),
    parentOrganization: { '@id': orgId },
    sameAs,
    makesOffer: [
      { '@type': 'Offer', itemOffered: { '@id': `${siteUrl}/#product-interlock-pavers` } },
      { '@type': 'Offer', itemOffered: { '@id': `${siteUrl}/#product-exterior-tiles` } },
    ],
  };

  const products = [
    {
      '@type': 'Product',
      '@id': `${siteUrl}/#product-interlock-pavers`,
      name: 'Interlock Pavers',
      description:
        'Neat, interlocking blocks in a choice of patterns and colours. Ideal for car porches, courtyards, driveways, walkways and parking areas.',
      brand: { '@id': orgId },
      manufacturer: { '@id': orgId },
      category: 'Interlocking concrete pavers',
      image: `${siteUrl}/assets/sites/kwa-kuttimoodu-zigzag-6-720.webp`,
    },
    {
      '@type': 'Product',
      '@id': `${siteUrl}/#product-exterior-tiles`,
      name: 'Exterior Tiles',
      description:
        'Outdoor tiles that give open spaces a clean, finished look. Ideal for homes, shops and commercial buildings.',
      brand: { '@id': orgId },
      manufacturer: { '@id': orgId },
      category: 'Exterior floor tiles',
      image: `${siteUrl}/assets/sites/grass-joint-slabs-6-720.webp`,
    },
  ];

  const website = {
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: siteUrl,
    name: site.name,
    publisher: { '@id': orgId },
    inLanguage: 'en-IN',
  };

  const faqPage = {
    '@type': 'FAQPage',
    '@id': `${siteUrl}/#faq`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [organization, localBusiness, website, ...products, faqPage],
  };
}
