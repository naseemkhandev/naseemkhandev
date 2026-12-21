// Run with node scripts/build-featured.mjs when the supplied PNGs change.
import { readFileSync, writeFileSync } from 'node:fs';

const folder = new URL('../assets/featured-section/', import.meta.url);
for (const [name, title, source] of [
  ['book-a-call', 'Book a Free 30-Minute Call', 'Cal.com'],
  ['visit-our-website', 'Visit Our Website', 'Naseem Khan Portfolio'],
]) {
  const image = readFileSync(new URL(name + '.png', folder)).toString('base64');
  writeFileSync(new URL(name + '.svg', folder), `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="915" viewBox="0 0 400 305">
  <title>${title} — ${source}</title>
  <style>
    text { font: 13px Arial, sans-serif; fill: #59636e }
    .title { font-size: 16px; font-weight: bold; fill: #1f2328 }
    .card { fill: white; stroke: #d1d9e0 }
    .header { fill: #f6f8fa }
    @media (prefers-color-scheme: dark) {
      text { fill: #aaa }
      .title { fill: #eee }
      .card { fill: #000; stroke: #3d444d }
      .header { fill: #1b1f23 }
    }
  </style>
  <rect class="card" x="1" y="1" width="398" height="303" rx="10"/>
  <path class="header" d="M1.5 43V11Q1.5 1.5 11 1.5H389Q398.5 1.5 398.5 11V43Z"/>
  <text x="15" y="27">Link</text>
  <image x="1.5" y="43" width="397" height="206" preserveAspectRatio="xMidYMid slice" xlink:href="data:image/png;base64,${image}"/>
  <text class="title" x="15" y="273">${title}</text>
  <text x="15" y="293">${source}</text>
</svg>
`);
}
