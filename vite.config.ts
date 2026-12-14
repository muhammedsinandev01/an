import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { site } from './src/config/site.ts';
import { buildJsonLd } from './src/config/schema.ts';
import { privacyHtml } from './src/config/privacy.ts';

/**
 * Injects the production URL + JSON-LD into index.html and emits
 * sitemap.xml and robots.txt, all driven from src/config/site.ts.
 */
function seo(siteUrl: string): Plugin {
  return {
    name: 'an-seo',
    transformIndexHtml(html) {
      const jsonLd = JSON.stringify(buildJsonLd(siteUrl)).replace(/</g, '\\u003c');
      return html
        .replaceAll('%SITE_URL%', siteUrl)
        .replace('<!--JSON_LD-->', `<script type="application/ld+json">${jsonLd}</script>`);
    },
    configureServer(server) {
      server.middlewares.use('/privacy-policy.html', (_req, res) => {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(privacyHtml(siteUrl));
      });
    },
    generateBundle(options) {
      if (options.dir?.includes('dist-ssr')) return;
      this.emitFile({ type: 'asset', fileName: 'privacy-policy.html', source: privacyHtml(siteUrl) });
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
    <image:image><image:loc>${siteUrl}/assets/og/og-image.jpg</image:loc></image:image>
  </url>
  <url>
    <loc>${siteUrl}/privacy-policy.html</loc>
    <lastmod>${today}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.2</priority>
  </url>
</urlset>
`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'llms.txt',
        source: `# ${site.name}\n\n> ${site.tagline} — ${site.address.full}.\n\n## Products\n- Interlock Pavers: car porches, courtyards, driveways, walkways and parking areas.\n- Exterior Tiles: homes, shops and commercial buildings.\n\n## Contact\n${site.phones.map((p) => `- Phone: ${p.display}`).join('\n')}\n- WhatsApp: https://wa.me/${site.whatsapp}\n${site.email ? `- Email: ${site.email}\n` : ''}- Instagram: ${site.social.instagram.url}\n- Facebook: ${site.social.facebook.url}\n\n## Pages\n- [Home](${siteUrl}/): products, designs, completed projects, FAQ and quotation form\n- [Privacy Policy](${siteUrl}/privacy-policy.html)\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      });
    },
  };
}

export default defineConfig(({ mode, isSsrBuild }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = (env.VITE_SITE_URL || site.defaultUrl).replace(/\/$/, '');
  if (!env.VITE_SITE_URL && mode === 'production' && !isSsrBuild) {
    console.warn(`\n⚠  VITE_SITE_URL is not set — canonical/sitemap use the placeholder ${siteUrl}\n`);
  }
  return {
    plugins: [react(), tailwindcss(), seo(siteUrl)],
    build: {
      target: 'es2020',
      // Hashed JS/CSS/fonts go to /static (cache forever); /assets holds media (see public/_headers).
      assetsDir: 'static',
      cssCodeSplit: false,
      assetsInlineLimit: 2048,
    },
  };
});
