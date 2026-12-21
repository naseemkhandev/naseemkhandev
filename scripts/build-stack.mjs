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
// React and React Native share a mark. Show it once, keeping both names accessible.
const logos = new Map();
for (const [, skills] of groups) {
  for (const [id, name] of skills) {
    logos.set(id, logos.has(id) ? logos.get(id) + ' / ' + name : name);
  }
}

function build(mobile) {
  const width = mobile ? 400 : 900;
  const columns = mobile ? 6 : 11;
  const size = mobile ? 48 : 60;
  const gap = mobile ? 14 : 18;
  const padding = mobile ? 20 : 26;
  const rows = Math.ceil(logos.size / columns);
  const height = padding * 2 + rows * (size + gap) - gap;
  const entries = [...logos];
  const tiles = [];
  let offset = 0;
  for (let row = 0; row < rows; row++) {
    // Balance the rows so the last logo never sits alone.
    const count = Math.ceil((entries.length - offset) / (rows - row));
    const left = (width - count * (size + gap) + gap) / 2;
    for (let col = 0; col < count; col++) {
      const [id, name] = entries[offset++];
      const logo = readFileSync(new URL('stack/' + id + '.svg', assets), 'utf8').trim();
      const x = left + col * (size + gap);
      const y = padding + row * (size + gap);
      tiles.push(`  <g transform="translate(${x} ${y}) scale(${size / 48})">
    <title>${name.replaceAll('&', '&amp;')}</title>
    ${logo}
  </g>`);
    }
  }
  const output = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <title>Technology stack</title>
  <defs>
    <linearGradient id="stack" x2="90%" y2="70%">
      <stop stop-color="#49208a"/><stop offset=".55" stop-color="#281947"/><stop offset="1" stop-color="#15121e"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" rx="18" fill="url(#stack)"/>
${tiles.join('\n')}
</svg>
`;
  writeFileSync(new URL(mobile ? 'stack-mobile.svg' : 'stack.svg', assets), output);
}

build(false);
build(true);
