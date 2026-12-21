// Requires cwebp. Run node scripts/build-featured.mjs after replacing the PNGs.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const folder = new URL('../assets/featured-section/', import.meta.url);
const cards = [
  ['book-a-call', 'Book a Free 30-Minute Call', 'Cal.com'],
  ['visit-our-website', 'Visit My Website', 'naseemkhan.dev'],
];

for (const [index, [name, title, source]] of cards.entries()) {
  const image = execFileSync('cwebp', [
    '-quiet', '-resize', '760', '0', '-q', '92', name + '.png', '-o', '-',
  ], { cwd: folder }).toString('base64');
  // Reserve four units on each inside edge to separate adjacent cards.
  const card = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="384" height="278" viewBox="${index ? -4 : 0} 0 384 278" font-family="Arial,sans-serif">
  <title>${title}</title>
  <clipPath id="frame"><rect width="380" height="266" rx="12"/></clipPath>
  <g clip-path="url(#frame)">
    <rect width="380" height="266" fill="#1c1234"/>
    <image width="380" height="197" overflow="hidden" preserveAspectRatio="xMidYMid slice" xlink:href="data:image/webp;base64,${image}"/>
  </g>
  <rect x=".5" y=".5" width="379" height="265" rx="12" stroke="#674a93" fill="none"/>
  <text x="16" y="225" fill="white" font-weight="bold" font-size="18">${title}</text>
  <path d="M350 224l12 -12m-11 0h11v11" stroke="#cfacff" stroke-width="2" fill="none"/>
  <text x="16" y="250" font-size="13" fill="#d4b4ff">${source}</text>
</svg>\n`;
  writeFileSync(new URL(name + '.svg', folder), card);
}
