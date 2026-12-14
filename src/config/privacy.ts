/** Static Privacy Policy page, generated at build time from site.ts. */
import { site } from './site.ts';

export function privacyHtml(siteUrl: string): string {
  const phones = site.phones.map((p) => `<a href="tel:${p.e164}">${p.display}</a>`).join(' / ');
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Privacy Policy | AN Industries</title>
<meta name="description" content="How AN Industries handles the information you share through this website." />
<link rel="canonical" href="${siteUrl}/privacy-policy.html" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
<meta name="theme-color" content="#171A18" />
<style>
  :root { color-scheme: light; }
  body { margin: 0; font-family: Manrope, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; background: #F7F6F2; color: #202321; line-height: 1.7; }
  header { background: #171A18; color: #fff; padding: 2.5rem 1.25rem; }
  header a { color: rgba(255,255,255,.7); text-decoration: none; font-size: .9rem; }
  header a:hover { color: #fff; }
  h1 { font-size: clamp(2rem, 5vw, 3.2rem); letter-spacing: -.03em; line-height: 1.05; margin: 1.25rem 0 .5rem; }
  .wrap { max-width: 46rem; margin: 0 auto; }
  main { padding: 3rem 1.25rem 5rem; }
  h2 { font-size: 1.25rem; letter-spacing: -.01em; margin-top: 2.5rem; }
  a { color: #B41E43; }
  .muted { color: #5E605C; font-size: .9rem; }
</style>
</head>
<body>
<header><div class="wrap">
  <a href="/">← Back to AN Industries</a>
  <h1>Privacy Policy</h1>
  <p class="muted" style="color:rgba(255,255,255,.6)">Last updated: December 2026</p>
</div></header>
<main><div class="wrap">
  <p>This policy explains how ${site.name} (“we”, “us”), ${site.address.full}, handles information you share through this website.</p>

  <h2>Information you share with us</h2>
  <p>When you use the enquiry form you provide your name, mobile number, location and the product you are interested in, and optionally a design or project reference. When you contact us by WhatsApp, phone or e-mail, we receive the details you choose to send.</p>

  <h2>How the enquiry form works</h2>
  <p>The form prepares a WhatsApp message containing your details. Nothing is sent until you press send inside WhatsApp. Messages sent through WhatsApp are also subject to WhatsApp’s own privacy policy. If an online form service is connected in future, your details will be sent directly to us for the same purpose.</p>

  <h2>How we use your information</h2>
  <p>We use your details only to respond to your enquiry: to prepare quotations, share designs and rates, and arrange delivery. We do not sell your information or share it with third parties for marketing.</p>

  <h2>Cookies and analytics</h2>
  <p>This website does not set advertising or analytics cookies. Links to WhatsApp, Google Maps, Instagram and Facebook take you to those services, which have their own policies.</p>

  <h2>Retention and your choices</h2>
  <p>We keep enquiry details only as long as needed to serve you. You may ask us at any time to correct or delete the information you have shared with us.</p>

  <h2>Contact</h2>
  <p>${site.name}<br />${site.address.full}<br />Phone: ${phones}${site.email ? `<br />E-mail: <a href="mailto:${site.email}">${site.email}</a>` : ''}</p>
</div></main>
</body>
</html>
`;
}
