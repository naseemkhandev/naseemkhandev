// Run node scripts/build-projects.mjs after editing PROJECTS.md or the screenshots.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const write = (path, data) => writeFileSync(new URL(path, root), data);
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const projects = read('PROJECTS.md').split(/^### /m).slice(1).map(section => {
  const title = section.split('\n')[0];
  const [, primary, id] = section.match(/<a href="([^"]+)"><img src="assets\/work\/([\w-]+).svg"/);
  const tech = [...section.matchAll(/<code>(.*?)<\/code>/g)].map(m => m[1]);
  const [, description] = section.match(/<p>([^<]+)<\/p>/);
  const destinations = [...section.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)]
    .map(([, href, label]) => ({ href, label: label.replaceAll('&nbsp;', ' ') }));
  const study = destinations.find(d => d.href === primary && /^(Case study|Web)$/i.test(d.label));
  const live = destinations.find(d => /^Live /i.test(d.label));
  const actions = [study && { ...study, label: 'Case study' }, live].filter(Boolean);
  if (!actions.length) throw Error('No project links for ' + title);
  return { title, id, actions, tech, description };
});

const categories = {
  bulkupai: 'iOS · Nutrition',
  autovinted: 'Chrome extension',
  slimqook: 'Private chef website',
  forever: 'E-commerce',
  rapidchat: 'Messaging',
  sparkai: 'AI tools',
  connectly: 'Social platform',
  connectme: 'Networking',
  swiftcart: 'E-commerce',
  verve: 'SaaS website',
  vetra: 'Project management',
  luro: 'Social marketing',
};

function preview(title, category, screenshot, mobile) {
  const label = mobile
    ? `<text x="16" y="288" font-size="20" font-weight="bold">${escape(title)}</text>`
    : `<text x="16" y="280" font-size="15"><tspan font-weight="bold">${escape(title)}</tspan><tspan font-size="12">　·　${escape(category)}</tspan></text>`;
  return `<clipPath id="preview"><rect x="16" y="14" width="388" height="242.5" rx="8"/></clipPath>
  <g clip-path="url(#preview)">
    <svg x="16" y="14" width="388" height="242.5" viewBox="0 0 1200 750">${screenshot}</svg>
  </g>
  ${label}`;
}

function render({ title, id, description, tech }, mobile) {
  const height = mobile ? 404 : 395;
  const tagsY = mobile ? 307 : 298;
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
    @media (prefers-color-scheme:dark) {
      text { fill:#e6edf3 }
      .surface { fill:#0d1117; stroke:#343b46 }
      .tag { fill:#252b35 }
    }
  </style>
  <rect class="surface" x=".5" y=".5" width="419" height="${height-1}"/>
  ${preview(title, categories[id], screenshot, mobile)}
  <g class="tags">${badges.join('\n    ')}</g>
  ${lines.map((line,i) => `<text x="16" y="${tagsY + 50 + i * 21}" font-size="16">${escape(line)}</text>`).join('\n  ')}
</svg>
`;
}

// SVG images cannot contain interactive links in a README. Each action is a
// separate linked image so GitHub keeps its own destination and keyboard focus.
function actionImage(label, count) {
  const width = 420 / count;
  const file = 'assets/ui/' + label.toLowerCase().replaceAll(' ', '-') + (count === 1 ? '-full' : '') + '.svg';
  const live = label.startsWith('Live ');
  write(file, `<svg xmlns="http://www.w3.org/2000/svg" width="${width*3}" height="144" viewBox="0 0 ${width} 48">
  <style>
    rect { fill:${live ? '#f5f1ff' : '#fff'}; stroke:#d1d9e0 }
    text { fill:#6030b5; font:600 16px Arial,sans-serif }
    @media (prefers-color-scheme:dark) {
      rect { fill:${live ? '#201839' : '#121720'}; stroke:#343b46 }
      text { fill:#cbb4ff }
    }
  </style>
  <rect x=".5" y=".5" width="${width-1}" height="47"/>
  <text x="50%" y="30" text-anchor="middle">${escape(label)} ↗</text>
</svg>
`);
  return file;
}

function linkedImage(href, src, alt, width, mobile) {
  const media = mobile ? '(min-width: 768px)' : '(max-width: 767px)';
  return `<a
  href="${escape(href)}"><picture><source media="${media}" srcset="assets/ui/empty.svg"/><img src="${src}" width="${width}%" alt="${escape(alt)}"/></picture></a>`;
}

function body(project, mobile) {
  const { title, id, description, tech, actions } = project;
  const src = 'assets/cards/' + (mobile ? 'mobile/' : '') + id + '.svg';
  write(src, render(project, mobile));
  return linkedImage(actions[0].href, src, [title, description, tech.join(', ')].join(' — '), mobile ? 100 : 50, mobile);
}

function footer({ title, actions }, mobile) {
  return actions.map(({ href, label }) => linkedImage(href,
    actionImage(label, actions.length), title + ' — ' + label,
    (mobile ? 100 : 50) / actions.length, mobile)).join('');
}

function grid(items) {
  // Keep adjacent images together without whitespace between the links.
  const rows = [];
  for (let i = 0; i < items.length; i += 2) {
    const pair = items.slice(i, i + 2);
    const desktop = pair.map(p => body(p, false)).join('') +
      pair.map(p => footer(p, false)).join('');
    const phone = pair.map(p => body(p, true) + footer(p, true));
    rows.push(phone[0] + desktop + (phone[1] || ''));
  }
  return '<p>' + rows.join('') + '</p>\n\n';
}

const md = read('README.md');
const start = md.indexOf('## Featured projects\n');
const end = md.indexOf('<p align="center"><a href="https://naseemkhan.dev/projects">', start);
if (start < 0 || end < 0 || !projects.length) throw Error('Check the project section headings');
write('README.md', md.slice(0,start) + `## Featured projects

Open a case study or try the live project. [All project links](PROJECTS.md)

<!-- Generated by scripts/build-projects.mjs from PROJECTS.md. Up to 767px: one full-width mobile card. Above 767px: two 50% desktop cards. -->
${grid(projects.slice(0,6))}<details>
<summary><b>Explore more projects</b> · Social networks, commerce and design</summary>

${grid(projects.slice(6))}</details>

` + md.slice(end));
