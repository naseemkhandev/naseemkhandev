// Run node scripts/build-stack.mjs after changing the local skill tiles.
import { readFileSync, writeFileSync } from 'node:fs';

const groups = [
  ["Languages", [["typescript-icon", "TypeScript"], ["javascript", "JavaScript"], ["python", "Python"], ["c-plusplus", "C++"], ["html-5", "HTML5"], ["css", "CSS"]]],
  ["Frontend", [["react", "React"], ["nextjs-icon", "Next.js"], ["redux", "Redux"], ["tailwindcss-icon", "Tailwind CSS"], ["vitejs", "Vite"]]],
  ["Mobile", [["react", "React Native"], ["expo-icon", "Expo"]]],
  ["Backend", [["nodejs-icon", "Node.js"], ["express", "Express"], ["nestjs", "NestJS"], ["socket-io", "Socket.IO"], ["kafka-icon", "Apache Kafka"], ["nginx", "NGINX"]]],
  ["Data", [["postgresql", "PostgreSQL"], ["mongodb-icon", "MongoDB"], ["mysql-icon", "MySQL"], ["redis", "Redis"], ["supabase-icon", "Supabase"], ["prisma", "Prisma"], ["convex", "Convex"]]],
  ["Auth & validation", [["firebase-icon", "Firebase Auth"], ["clerk-icon", "Clerk"], ["jwt-icon", "JWT"], ["zod", "Zod"]]],
  ["Cloud & DevOps", [["docker-icon", "Docker"], ["aws", "AWS"], ["github-actions", "GitHub Actions"], ["vercel-icon", "Vercel"], ["cloudflare-icon", "Cloudflare"], ["linux-tux", "Linux"], ["git-icon", "Git"]]],
  ["AI & automation", [["openai-icon", "OpenAI API"], ["google-gemini-icon", "Google Gemini"], ["langchain-icon", "LangChain"], ["n8n-icon", "n8n"], ["zapier-icon", "Zapier"], ["make", "Make.com"], ["chrome", "Chrome Manifest V3"]]],
];

const assets = new URL('../assets/', import.meta.url);
const escape = text => text.replaceAll('&', '&amp;');

function build(mobile) {
  const width = mobile ? 400 : 900;
  const height = mobile ? 86 : 66;
  const size = mobile ? 44 : 48;
  const definitions = new Map();
  const rows = groups.map(([category, skills], index) => {
    const tiles = skills.map(([id, name], column) => {
      if (!definitions.has(id)) {
        const svg = readFileSync(new URL('stack/' + id + '.svg', assets), 'utf8').trim();
        definitions.set(id, '<g id="tile-' + id + '">' + svg + '</g>');
      }
      const x = (mobile ? 12 : 196) + column * (size + (mobile ? 9 : 12));
      const y = mobile ? 32 : 9;
      return `    <g transform="translate(${x} ${y}) scale(${size / 48})"><title>${escape(name)}</title><use href="#tile-${id}"/></g>`;
    });
    return `  <g transform="translate(0 ${index * height})">
    <rect class="${index % 2 ? 'alt' : 'base'}" width="${width}" height="${height}" stroke-width="0.8"/>
    <text x="${mobile ? 12 : 18}" y="${mobile ? 22 : 39}">${escape(category)}</text>
${tiles.join('\n')}
  </g>`;
  });
  const total = height * rows.length;
  const output = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${total}" width="${width}" height="${total}">
  <title>Technology stack</title>
  <style>
    text { font: 600 16px Arial, sans-serif; fill: #1f2328 }
    .base, .alt { fill: white; stroke: #d1d9e0 }
    .alt { fill: #f6f8fa }
    @media (prefers-color-scheme: dark) {
      text { fill: #f0f6fc }
      .base, .alt { fill: #0d1117; stroke: #3d444d }
      .alt { fill: #151b23 }
    }
  </style>
  <defs>
${[...definitions.values()].join('\n')}
  </defs>
${rows.join('\n')}
</svg>
`;
  writeFileSync(new URL(mobile ? 'stack-mobile.svg' : 'stack.svg', assets), output);
}

build(false);
build(true);
