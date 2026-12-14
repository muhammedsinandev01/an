import { Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { WhatsAppIcon } from '../components/icons';
import { ButtonLink, Reveal } from '../components/ui';
import { site } from '../config/site';
import { telUrl, whatsappUrl } from '../utils/whatsapp';

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative bg-sand py-24 sm:py-32 lg:py-40">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-stone-dark">
              <span className="text-crimson">06</span>
              Contact
            </p>
            <h2 id="contact-title" className="display mt-5 text-balance text-[2.6rem] text-ink sm:text-5xl lg:text-[4rem]">
              Transform Your Outdoor Space
            </h2>
            <p className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-stone-dark">
              Tell us your requirements and get a quote directly from the manufacturer.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-10 grid gap-3 sm:grid-cols-2">
            <ButtonLink href={whatsappUrl()} external variant="whatsapp">
              <WhatsAppIcon /> WhatsApp Us
            </ButtonLink>
            <ButtonLink href={telUrl(site.phones[0].e164)} variant="outline-dark">
              <Phone className="size-4" aria-hidden="true" /> Call Now
            </ButtonLink>
          </Reveal>

          <Reveal delay={0.15}>
            <dl className="mt-12 divide-y divide-charcoal/12 border-y border-charcoal/12">
              <div className="flex gap-4 py-5">
                <dt className="sr-only">Phone</dt>
                <Phone className="mt-0.5 size-5 shrink-0 text-crimson" strokeWidth={1.6} aria-hidden="true" />
                <dd className="grid gap-1">
                  {site.phones.map((p) => (
                    <a key={p.e164} href={telUrl(p.e164)} className="text-lg font-semibold text-ink tabular-nums hover:text-crimson">
                      {p.display}
                    </a>
                  ))}
                </dd>
              </div>
              {site.email && (
                <div className="flex gap-4 py-5">
                  <dt className="sr-only">Email</dt>
                  <Mail className="mt-0.5 size-5 shrink-0 text-crimson" strokeWidth={1.6} aria-hidden="true" />
                  <dd>
                    <a href={`mailto:${site.email}`} className="font-medium break-all text-ink hover:text-crimson">
                      {site.email}
                    </a>
                  </dd>
                </div>
              )}
              <div className="flex gap-4 py-5">
                <dt className="sr-only">Address</dt>
                <MapPin className="mt-0.5 size-5 shrink-0 text-crimson" strokeWidth={1.6} aria-hidden="true" />
                <dd>
                  <address className="not-italic leading-relaxed text-ink">
                    <span className="font-semibold">AN Industries</span>
                    <br />
                    {site.address.street},
                    <br />
                    {site.address.locality}, {site.address.region} – {site.address.postalCode}
                  </address>
                  <a
                    href={site.maps.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-charcoal/25 underline-offset-4 hover:decoration-crimson"
                  >
                    <Navigation className="size-4" aria-hidden="true" /> Get Directions
                  </a>
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6 xl:col-span-6 xl:col-start-7">
          <EnquiryForm />
        </Reveal>
      </div>
    </section>
  );
}
