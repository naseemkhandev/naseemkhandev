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
  ["AI agents & LLMs", [["openai-icon", "OpenAI API"], ["claude-icon", "Anthropic Claude"], ["google-gemini-icon", "Google Gemini"], ["langchain-icon", "LangChain"]]],
  ["Automation", [["n8n-icon", "n8n"], ["zapier-icon", "Zapier"], ["make", "Make.com"], ["chrome", "Chrome Manifest V3"]]],
];

const assets = new URL('../assets/', import.meta.url);
const escape = text => text.replaceAll('&', '&amp;');

function build(mobile) {
  const width = mobile ? 400 : 800;
  const rowHeight = mobile ? 92 : 80;
  const height = groups.length * rowHeight;
  const size = mobile ? 42 : 50;
  const definitions = new Map();
  const rows = groups.map(([category, skills], index) => {
    const logos = skills.map(([id, name], column) => {
      if (!definitions.has(id)) {
        const svg = readFileSync(new URL('stack/' + id + '.svg', assets), 'utf8').trim();
        definitions.set(id, `<g id="tile-${id}">${svg}</g>`);
      }
      const x = mobile ? 17 + column * 54 : 222 + column * 64;
      const y = mobile ? 36 : 15;
      return `    <g transform="translate(${x} ${y}) scale(${size / 48})"><title>${escape(name)}</title><use href="#tile-${id}"/></g>`;
    });
    return `  <g transform="translate(0 ${index * rowHeight})">
${index ? `<path d="M16 0H${width - 16}" stroke="#d8bdff" opacity=".22"/>` : ''}
    <text x="${mobile ? 17 : 24}" y="${mobile ? 25 : 46}" font-family="Arial,sans-serif" font-size="${mobile ? 16 : 18}" font-weight="bold" fill="#f7f3ff">${escape(category)}</text>
${logos.join('\n')}
  </g>`;
  });
  const output = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <title>Technology stack</title>
  <defs>
    <linearGradient id="stack" x2="90%" y2="70%">
      <stop stop-color="#49208a"/><stop offset=".55" stop-color="#281947"/><stop offset="1" stop-color="#15121e"/>
    </linearGradient>
${[...definitions.values()].join('\n')}
  </defs>
  <rect width="${width}" height="${height}" rx="18" fill="url(#stack)"/>
${rows.join('\n')}
</svg>
`;
  writeFileSync(new URL(mobile ? 'stack-mobile.svg' : 'stack.svg', assets), output);
}

build(false);
build(true);
