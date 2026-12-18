import { Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { WhatsAppIcon } from '../components/icons';
import { PaverBand } from '../components/paving';
import { ButtonLink, Reveal, SplitText } from '../components/ui';
import { site } from '../config/site';
import { telUrl, whatsappUrl } from '../utils/whatsapp';

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative bg-charcoal text-white">
      <PaverBand recipe={{ pattern: 'stepped', base: 'grey', accent: 'none' }} rows={4} className="h-16 sm:h-20" />
      <div className="container-x grid gap-14 py-24 sm:py-32 lg:grid-cols-12 lg:gap-12 lg:py-36">
        <div className="lg:col-span-5">
          <Reveal>
            <h2 id="contact-title" className="display text-balance text-[2.3rem] text-white sm:text-5xl lg:text-[3.8rem]">
              <SplitText text="Transform Your Outdoor Space" />
            </h2>
            <p className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-white/65">
              Tell us your requirements and get a quote directly from the manufacturer.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-10 grid gap-3 sm:grid-cols-2">
            <ButtonLink href={whatsappUrl()} external variant="whatsapp">
              <WhatsAppIcon /> WhatsApp Us
            </ButtonLink>
            <ButtonLink href={telUrl(site.phones[0].e164)} variant="outline-light">
              <Phone className="size-4" aria-hidden="true" /> Call Now
            </ButtonLink>
          </Reveal>

          <Reveal delay={0.15}>
            <dl className="mt-12 divide-y divide-white/15 border-y border-white/15">
              <div className="flex gap-4 py-5">
                <dt className="sr-only">Phone</dt>
                <Phone className="mt-0.5 size-5 shrink-0 text-white/50" strokeWidth={1.6} aria-hidden="true" />
                <dd className="grid gap-1">
                  {site.phones.map((p) => (
                    <a key={p.e164} href={telUrl(p.e164)} className="text-lg font-semibold text-white tabular-nums hover:underline">
                      {p.display}
                    </a>
                  ))}
                </dd>
              </div>
              {site.email && (
                <div className="flex gap-4 py-5">
                  <dt className="sr-only">Email</dt>
                  <Mail className="mt-0.5 size-5 shrink-0 text-white/50" strokeWidth={1.6} aria-hidden="true" />
                  <dd>
                    <a href={`mailto:${site.email}`} className="font-medium break-all text-white hover:underline">
                      {site.email}
                    </a>
                  </dd>
                </div>
              )}
              <div className="flex gap-4 py-5">
                <dt className="sr-only">Address</dt>
                <MapPin className="mt-0.5 size-5 shrink-0 text-white/50" strokeWidth={1.6} aria-hidden="true" />
                <dd>
                  <address className="not-italic leading-relaxed text-white/80">
                    <span className="font-semibold text-white">AN Industries</span>
                    <br />
                    {site.address.street},
                    <br />
                    {site.address.locality}, {site.address.region} – {site.address.postalCode}
                  </address>
                  <a
                    href={site.maps.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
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
