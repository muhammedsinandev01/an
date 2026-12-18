import { ArrowUpRight, Navigation, Phone } from 'lucide-react';
import { site } from '../config/site';
import { nav } from '../data/content';
import { telUrl, whatsappUrl } from '../utils/whatsapp';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './icons';
import { Mark } from './Mark';
import { PaverBand } from './paving';

export function Footer() {
  const year = 2026;
  return (
    <footer className="bg-ink pb-28 text-white sm:pb-10" aria-labelledby="footer-title">
      <PaverBand recipe={{ pattern: 'rectangular', base: 'charcoal', accent: 'none' }} rows={3} className="h-12" />
      <div className="container-x">
        {/* CTA band */}
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 py-16 lg:flex-row lg:items-end lg:py-20">
          <p className="display max-w-3xl text-balance text-[2rem] sm:text-5xl lg:text-[3.6rem]">
            Planning a driveway, porch or courtyard?
            <span className="text-white/45"> Talk to the people who make the pavers.</span>
          </p>
          <a
            href="#contact"
            className="group inline-flex shrink-0 items-center gap-3 border-b border-crimson pb-2 text-lg font-semibold transition-colors hover:text-crimson"
          >
            Get a Quote
            <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <Mark className="h-14 w-auto shrink-0 text-white" />
              <div>
                <p id="footer-title" className="wide text-lg font-extrabold tracking-[0.04em]">
                  AN INDUSTRIES
                </p>
                <p className="text-sm text-white/55">{site.tagline}</p>
              </div>
            </div>
            <address className="mt-8 not-italic leading-relaxed text-white/70">
              {site.address.street},
              <br />
              {site.address.locality}, {site.address.region} – {site.address.postalCode}
            </address>
          </div>

          <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-6">
            <p className="label text-white/60">Explore</p>
            <ul className="mt-5 grid gap-2.5">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="text-white/75 transition-colors hover:text-white">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="label text-white/60">Contact</p>
            <ul className="mt-5 grid gap-3">
              {site.phones.map((p) => (
                <li key={p.e164}>
                  <a href={telUrl(p.e164)} className="inline-flex items-center gap-2.5 text-white/85 tabular-nums hover:text-white">
                    <Phone className="size-4 text-white/60" aria-hidden="true" /> {p.display}
                  </a>
                </li>
              ))}
              <li>
                <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 text-white/85 hover:text-white">
                  <WhatsAppIcon className="size-4 text-[#25D366]" /> WhatsApp Us
                </a>
              </li>
              <li>
                <a href={site.maps.directionsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 text-white/85 hover:text-white">
                  <Navigation className="size-4 text-white/60" aria-hidden="true" /> Get Directions
                </a>
              </li>
              {site.email && (
                <li>
                  <a href={`mailto:${site.email}`} className="break-all text-white/60 hover:text-white">
                    {site.email}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="label text-white/60">Follow</p>
            <ul className="mt-5 grid gap-3">
              <li>
                <a href={site.social.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 text-white/85 hover:text-white">
                  <InstagramIcon className="size-4" /> {site.social.instagram.handle}
                </a>
              </li>
              <li>
                <a href={site.social.facebook.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 text-white/85 hover:text-white">
                  <FacebookIcon className="size-4" /> {site.social.facebook.handle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-8 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between sm:pr-20">
          <p>© {year} AN Industries. All rights reserved.</p>
          <p className="flex gap-6">
            <a href="/privacy-policy.html" className="hover:text-white">
              Privacy Policy
            </a>
            <a href="#top" className="hover:text-white">
              Back to top ↑
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
