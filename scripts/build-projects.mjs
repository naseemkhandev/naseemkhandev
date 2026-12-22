// Edit project text, technologies and destinations in PROJECTS.md, then run this script.
import { readFileSync, writeFileSync } from 'node:fs';
import { cardTop } from './card-theme.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const write = (path, data) => writeFileSync(new URL(path, root), data);
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const projects = read('PROJECTS.md').split(/^### /m).slice(1).map(section => {
  const title = section.split('\n')[0];
  const [, href, id] = section.match(/<a href="([^"]+)"><img src="assets\/work\/([\w-]+).svg"/);
  const tech = [...section.matchAll(/<code>(.*?)<\/code>/g)].map(m => m[1]).join(' · ');
  const [, description] = section.match(/<p>([^<]+)<\/p>/);
  return { title, id, href, tech, description };
});

function renderCard({ title, id, description, tech, href }, index) {
  const [, image] = read(`assets/work/${id}.svg`).match(/xlink:href="(data:image\/[^"]+)"/);
  const words = description.split(' ');
  const lines = [''];
  for (const word of words) {
    if (lines.at(-1).length + word.length + 1 > 46) lines.push('');
    lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
  }
  if (lines.length > 2) throw Error('Shorten description for ' + title);
  const body = lines.map((line, i) =>
    `<text y="${57 + i * 21}" font-size="15" fill="#eee8fa">${escape(line)}</text>`).join('\n    ');
  const src = `assets/cards/${id}.svg`;
  write(src, cardTop(image, 260, escape(title), body + `\n    <text y="106">${escape(tech)}</text>`, 384, index % 2));
  return { href, src, alt: [title, description, tech].join(' — ') };
}

function grid(cards) {
  const rows = [];
  for (let i = 0; i < cards.length; i += 2) {
    const pair = cards.slice(i, i + 2);
    rows.push(pair.map(({ href, src, alt }) => {
      const img = `<img src="${src}" width="${pair.length === 1 ? 100 : 50}%" alt="${escape(alt)}" />`;
      return `<a href="${escape(href)}"><picture><source media="(max-width: 767px)" srcset="${src}" width="100%" />${img}</picture></a>`;
    }).join(''));
  }
  return '<p align="center">\n  ' + rows.join('<br />\n  ') + '\n</p>';
}

const featured = [
  { href: 'https://cal.com/naseemkhan/personal-portfolio-meet?overlayCalendar=true', src: 'assets/featured-section/book-a-call.svg', alt: 'Book a Free 30-Minute Call — Cal.com' },
  { href: 'https://naseemkhan.dev', src: 'assets/featured-section/visit-our-website.svg', alt: 'Visit My Website — naseemkhan.dev' },
];
const cards = projects.map(renderCard);
const md = read('README.md');
const featuredRegion = /<!-- featured:start -->[\s\S]*?<!-- featured:end -->/;
const region = /<!-- showcase:start -->[\s\S]*?<!-- showcase:end -->/;
if (!featuredRegion.test(md) || !region.test(md) || !cards.length) throw Error('Check the showcase markers and project list');
write('README.md', md.replace(featuredRegion, `<!-- featured:start -->
## Featured

${grid(featured)}
<!-- featured:end -->`).replace(region, `<!-- showcase:start -->
## Projects

${grid(cards.slice(0, 6))}

<details>
<summary><b>Explore more projects</b></summary>

${grid(cards.slice(6))}

</details>

<p align="center">
  <a href="PROJECTS.md"><b>View all projects</b></a> &nbsp;·&nbsp;
  <a href="https://naseemkhan.dev/projects"><b>Explore my portfolio ↗</b></a>
</p>
<!-- showcase:end -->`));
