/**
 * Pre-renders the React app to static HTML after `vite build`, so search
 * engines and first paint get full content without waiting for JavaScript.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');

const { render } = await import(pathToFileURL(ssrEntry).href);
const html = render();
const file = path.join(dist, 'index.html');
const template = fs.readFileSync(file, 'utf8');
if (!template.includes('<!--app-html-->')) throw new Error('Placeholder <!--app-html--> not found in dist/index.html');
fs.writeFileSync(file, template.replace('<!--app-html-->', html));
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`✓ prerendered dist/index.html (${(html.length / 1024).toFixed(1)} KB of HTML)`);
