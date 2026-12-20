// Run node scripts/build-projects.mjs after editing PROJECTS.md or the screenshots.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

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
  const actions = destinations.sort((a,b) => Number(b.href === primary) - Number(a.href === primary));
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

// Keep the original screenshot and its clipping intact inside a padded 8:5 viewport.
const border = `<style>
    .frame { fill:none; stroke:#d1d9e0 }
    @media (prefers-color-scheme:dark) { .frame { stroke:#3d444d } }
  </style>`;
function renderCard({ title, id, description, tech }, mobile) {
  const screenshot = read(`assets/work/${id}.svg`).trim()
    .replace('width="1200" height="750" viewBox=', 'x="14" y="8" width="392" height="245" viewBox=');
  const height = 253 + (mobile ? 142 : 136);
  const tagsY = mobile ? 48 : 42;
  const label = mobile
    ? `<text x="14" y="30" font-size="20" font-weight="bold">${escape(title)}</text>`
    : `<text x="14" y="26" font-size="16"><tspan font-weight="bold">${escape(title)}</tspan><tspan font-size="13">　·　${escape(categories[id])}</tspan></text>`;
  const words = description.split(' ');
  const splits = words.slice(1).map((_, i) => [
    words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')
  ]);
  const longest = pair => Math.max(...pair.map(line => line.length));
  const lines = description.length <= 38 ? [description] :
    splits.sort((a, b) => longest(a) - longest(b))[0];
  if (longest(lines) > 38) throw Error('Shorten the description for ' + title);
  let x = 14;
  const badges = tech.map(name => {
    const width = name.length * 8 + 14;
    const badge = `<g transform="translate(${x} ${tagsY})"><rect class="tag" width="${width}" height="22" rx="5"/><text x="7" y="15">${escape(name)}</text></g>`;
    x += width + 5;
    return badge;
  });
  if (x > 411) throw Error('Too many tags for ' + title);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1260" height="${height * 3}" viewBox="0 0 420 ${height}">
  <title>${escape(title)}</title>
  <style>
    text { font-family:Arial,sans-serif; fill:#1f2328 }
    .tag { fill:#eff1f4 }
    .tags text { font-family:monospace; font-size:13px }
    @media (prefers-color-scheme:dark) {
      text { fill:#e6edf3 }
      .tag { fill:#252b35 }
    }
  </style>
  ${border}
  <path class="frame" d="M.5 ${height} V.5 H419.5 V${height}"/>
  ${screenshot}
  <g transform="translate(0 253)">
  ${label}
  <g class="tags">${badges.join('\n    ')}</g>
  ${lines.map((line,i) => `<text x="14" y="${tagsY + 50 + i * 21}" font-size="16">${escape(line)}</text>`).join('\n  ')}
  </g>
</svg>
`;
}

// Separate text links keep each destination clickable in both responsive layouts.
function linkLabel(label, percent, first, last) {
  const width = 420 * percent / 100;
  const x = first ? 14 : 16;
  const variant = percent === 100 ? '-full' : last && percent !== 74 ? '-' + percent : '';
  const file = 'assets/ui/' + label.toLowerCase().replaceAll(' ', '-') + variant + '.svg';
  write(file, `<svg xmlns="http://www.w3.org/2000/svg" width="${percent * 126 / 10}" height="120" viewBox="0 0 ${width} 40">
  <style>
    text { fill:#0969da; font:15px Arial,sans-serif }
    @media (prefers-color-scheme:dark) { text { fill:#58a6ff } }
  </style>
  ${border}
  <path class="frame" d="M0 39.5 H${width}${first ? ' M.5 0 V40' : ''}${last ? ` M${width - .5} 0 V40` : ''}"/>
${!first ? '<text x="0" y="20" style="fill:#8b949e">·</text>' : ''}
  <text x="${x}" y="20" text-decoration="underline">${escape(label)}</text>
</svg>
`);
  return file;
}

// Pin published artwork to an immutable path. Keep new or edited assets
// relative until they have a commit that contains their current contents.
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const revision = git('log', '-1', '--format=%H', '--', 'assets/cards', 'assets/ui');
const committed = new Map(git('ls-tree', '-r', revision, 'assets/cards', 'assets/ui')
  .split('\n').map(line => {
    const [entry, path] = line.split('\t');
    return [path, entry.split(' ')[2]];
  }));

function assetUrl(path) {
  if (committed.get(path) !== git('hash-object', path)) return path;
  return `https://raw.githubusercontent.com/naseemkhandev/naseemkhandev/${revision}/${path}`;
}

function linkedImage(href, src, alt, width, mobile) {
  const media = mobile ? '(min-width: 768px)' : '(max-width: 767px)';
  return `<a
  href="${escape(href)}"><picture><source media="${media}" srcset="assets/ui/empty.svg" width="0" height="0"/><img align="top" src="${assetUrl(src)}" width="${width}%" alt="${escape(alt)}"/></picture></a>`;
}

function card(project, mobile) {
  const { title, id, description, tech, actions } = project;
  const src = 'assets/cards/' + (mobile ? 'mobile/' : '') + id + '.svg';
  write(src, renderCard(project, mobile));
  return linkedImage(actions[0].href, src, [title, description, tech.join(', ')].join(' — '), mobile ? 100 : 50, mobile);
}

function footer({ title, actions }, mobile) {
  // Use even percentages so desktop links occupy whole percentages of the row.
  let remaining = 100;
  return actions.map(({ href, label }, index) => {
    const share = index === actions.length - 1 ? remaining : 2 * (label.length + 3);
    remaining -= share;
    if (share <= 0) throw Error('Too many links for ' + title);
    return linkedImage(href, linkLabel(label, share, index === 0, index === actions.length - 1),
      title + ' — ' + label, mobile ? share : share / 2, mobile);
  }).join('');
}

function grid(items) {
  // On desktop, render both cards, then both sets of links.
  // No whitespace between inline images so each row adds up to exactly 100%.
  const rows = [];
  const parts = [card, footer];
  for (let i = 0; i < items.length; i += 2) {
    const pair = items.slice(i, i + 2);
    const desktop = parts.flatMap(part => pair.map(p => part(p, false))).join('');
    const phone = pair.map(p => parts.map(part => part(p, true)).join(''));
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
