// Run node scripts/build-projects.mjs after editing PROJECTS.md or the screenshots.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const write = (path, data) => writeFileSync(new URL(path, root), data);
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const projects = read('PROJECTS.md').split(/^### /m).slice(1).map(section => {
  const title = section.split('\n')[0];
  const [, link, id] = section.match(/<a href="([^"]+)"><img src="assets\/work\/([\w-]+).svg"/);
  const tech = [...section.matchAll(/<code>(.*?)<\/code>/g)].map(m => m[1]);
  const [, description] = section.match(/<p>([^<]+)<\/p>/);
  return { title, id, link, tech, description };
});

function render({ title, id, description, tech }) {
  const screenshot = read('assets/work/' + id + '.svg').match(/<image [^>]+\/>/)[0];
  const words = description.split(' ');
  const splits = words.slice(1).map((_, i) => [
    words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')
  ]);
  const longest = pair => Math.max(...pair.map(line => line.length));
  const lines = description.length <= 38 ? [description] :
    splits.sort((a, b) => longest(a) - longest(b))[0];
  if (longest(lines) > 38) throw Error('Shorten the description for ' + title);
  let x = 16;
  const badges = tech.map(name => {
    const width = name.length * 8 + 14;
    const badge = `<g transform="translate(${x} 307)"><rect class="tag" width="${width}" height="22" rx="5"/><text x="7" y="15">${escape(name)}</text></g>`;
    x += width + 5;
    return badge;
  });
  if (x > 411) throw Error('Too many tags for ' + title);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1260" height="1224" viewBox="0 0 420 408">
  <title>${escape(title)}</title>
  <style>
    text { font-family:Arial,sans-serif; fill:#1f2328 }
    .surface { fill:#fff; stroke:#d1d9e0 }
    .tag { fill:#eff1f4 }
    .tags text { font-family:monospace; font-size:13px }
    .link { fill:#6333bd }
    @media (prefers-color-scheme:dark) {
      text { fill:#e6edf3 }
      .surface { fill:#0d1117; stroke:#343b46 }
      .tag { fill:#252b35 }
      .link { fill:#c5a5ff }
    }
  </style>
  <rect class="surface" x=".5" y=".5" width="419" height="407"/>
  <clipPath id="preview"><rect x="16" y="14" width="388" height="242.5" rx="8"/></clipPath>
  <g clip-path="url(#preview)">
    <svg x="16" y="14" width="388" height="242.5" viewBox="0 0 1200 750">${screenshot}</svg>
  </g>
  <text x="16" y="288" font-size="20" font-weight="bold">${escape(title)}</text>
  <text class="link" x="403" y="287" text-anchor="end" font-size="14" font-weight="bold">Case study ↗</text>
  <g class="tags">${badges.join('\n    ')}</g>
  ${lines.map((line,i) => `<text x="16" y="${357+i*22}" font-size="16">${escape(line)}</text>`).join('\n  ')}
</svg>
`;
}

// One link per project. The inactive picture has zero natural dimensions.
// Adjacent half-width images must have no intervening whitespace.
function card(project, right) {
  const { title, id, description, tech, link } = project;
  const src = 'assets/cards/' + id + '.svg';
  write(src, render(project));
  const alt = escape([title, description, tech.join(', ')].join(' — '));
  const narrow = '<picture><source media="(max-width: 767px)" srcset="' + src + '"/><img src="assets/ui/empty.svg" alt=""/></picture>';
  const wide = '<picture><source media="(max-width: 767px)" srcset="assets/ui/empty.svg"/><img src="' + src + '" width="50%" alt="' + alt + '"/></picture>';
  return '<a href="' + link + '">' + (right ? wide + narrow : narrow + wide) + '</a>';
}

function grid(items) {
  // Break lines inside the anchor tags so whitespace cannot split a pair.
  const links = items.map((item, i) => card(item, i % 2).replace('<a href=', '<a\n  href='));
  return '<p>' + links.join('') + '</p>\n\n';
}

const md = read('README.md');
const start = md.indexOf('## Featured projects\n');
const end = md.indexOf('<p align="center"><a href="https://naseemkhan.dev/projects">', start);
if (start < 0 || end < 0 || !projects.length) throw Error('Check the project section headings');
write('README.md', md.slice(0,start) + `## Featured projects

Select a project to read its case study, or [browse live demos](PROJECTS.md).

<!-- Generated from PROJECTS.md by scripts/build-projects.mjs -->
${grid(projects.slice(0,6))}<details>
<summary><b>Explore more projects</b> · Social networks, commerce and design</summary>

${grid(projects.slice(6))}</details>

` + md.slice(end));
