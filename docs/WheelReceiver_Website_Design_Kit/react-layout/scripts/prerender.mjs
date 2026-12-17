import fs from 'node:fs/promises';
import { render } from '../.prerender/prerender-entry.js';

const file = new URL('../dist/index.html', import.meta.url);
const html = await fs.readFile(file, 'utf8');
if (!html.includes('<!--app-html-->')) throw new Error('Missing React prerender placeholder');
let prerendered = html.replace('<!--app-html-->', render());
// Strip crossorigin attributes so dist/index.html can be opened directly via file:// in any browser
prerendered = prerendered.replaceAll(' crossorigin', '');
await fs.writeFile(file, prerendered);
console.log('Prerendered landing-page content into dist/index.html (offline file:// compatible)');
