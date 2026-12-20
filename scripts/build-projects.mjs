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

// The short headline and caption share the desktop preview with the screenshot.
const previews = {
  bulkupai: ['iOS · Nutrition', 'Meal tracking|from a photo', '#ad99ff'],
  autovinted: ['Chrome extension', 'One dashboard,|24 Vinted sites', '#53d6cb'],
  slimqook: ['Private chef website', 'Food photography|in motion', '#ffb56e'],
  forever: ['E-commerce', 'From checkout|to delivery', '#7adbd4'],
  rapidchat: ['Messaging', 'Private chats|in real time', '#81b6ff'],
  sparkai: ['AI tools', 'Writing and|image editing', '#c898ff'],
  connectly: ['Social platform', 'Creator feeds|and live alerts', '#fa9fc6'],
  connectme: ['Networking', 'Profiles and|connections', '#80b8ff'],
  swiftcart: ['E-commerce', 'Electronics|storefront', '#8be8cf'],
  verve: ['SaaS website', 'Editable pricing|and FAQs', '#87d7cc'],
  vetra: ['Project management', 'A workspace|for teams', '#84a9ff'],
  luro: ['Social marketing', 'Planning and|analytics', '#c79fff'],
};

function desktopPreview(title, category, caption, accent, screenshot) {
  return `<rect x="14" y="8" width="392" height="172" fill="#0b0b10"/>
  <circle cx="37" cy="38" r="2.5" fill="${accent}"/>
  <text x="45" y="41" style="fill:#c2becd;font:9px monospace;letter-spacing:1px">CASE STUDY</text>
  <text x="34" y="81" style="fill:white;font-size:24px;font-weight:600">${escape(title)}</text>
  ${caption.split('|').map((line, i) => `<text x="34" y="${106+i*17}" style="fill:#b8b8c5;font-size:13px">${escape(line)}</text>`).join('\n  ')}
  <clipPath id="preview"><rect x="184" y="30" width="208" height="130" rx="5"/></clipPath>
  <g clip-path="url(#preview)">
    <svg x="184" y="30" width="208" height="130" viewBox="0 0 1200 750">${screenshot}</svg>
  </g>
  <text x="15" y="202" font-size="15"><tspan font-weight="bold">${escape(title)}</tspan><tspan class="category" font-size="12">　·　${escape(category)}</tspan></text>`;
}

function mobilePreview(title, screenshot) {
  return `<clipPath id="preview"><rect x="16" y="14" width="388" height="242.5" rx="8"/></clipPath>
  <g clip-path="url(#preview)">
    <svg x="16" y="14" width="388" height="242.5" viewBox="0 0 1200 750">${screenshot}</svg>
  </g>
  <text x="16" y="288" font-size="20" font-weight="bold">${escape(title)}</text>`;
}

function render({ title, id, description, tech }, mobile) {
  const height = mobile ? 408 : 350;
  const tagsY = mobile ? 307 : 220;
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
    const badge = `<g transform="translate(${x} ${tagsY})"><rect class="tag" width="${width}" height="22" rx="5"/><text x="7" y="15">${escape(name)}</text></g>`;
    x += width + 5;
    return badge;
  });
  if (x > 411) throw Error('Too many tags for ' + title);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1260" height="${height * 3}" viewBox="0 0 420 ${height}">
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
  <rect class="surface" x=".5" y=".5" width="419" height="${height-1}"/>
  ${mobile ? mobilePreview(title, screenshot) : desktopPreview(title, ...previews[id], screenshot)}
  <text class="link" x="${mobile ? 403 : 16}" y="${mobile ? 287 : 330}" text-anchor="${mobile ? 'end' : 'start'}" font-size="15">Case study ↗</text>
  <g class="tags">${badges.join('\n    ')}</g>
  ${lines.map((line,i) => `<text x="16" y="${tagsY + 50 + i * 21}" font-size="16">${escape(line)}</text>`).join('\n  ')}
</svg>
`;
}

// One link per project. The inactive picture has zero natural dimensions.
// Adjacent half-width images must have no intervening whitespace.
function card(project, right) {
  const { title, id, description, tech, link } = project;
  const src = 'assets/cards/' + id + '.svg';
  const mobileSrc = 'assets/cards/mobile/' + id + '.svg';
  write(src, render(project, false));
  write(mobileSrc, render(project, true));
  const alt = escape([title, description, tech.join(', ')].join(' — '));
  const narrow = '<picture><source media="(max-width: 767px)" srcset="' + mobileSrc + '"/><img src="assets/ui/empty.svg" alt=""/></picture>';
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

<!-- Generated by scripts/build-projects.mjs from PROJECTS.md. Up to 767px: one full-width mobile card. Above 767px: two 50% desktop cards. -->
${grid(projects.slice(0,6))}<details>
<summary><b>Explore more projects</b> · Social networks, commerce and design</summary>

${grid(projects.slice(6))}</details>

` + md.slice(end));
