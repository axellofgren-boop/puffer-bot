// Puffer bot server: serves the screen-share page and asks Groq's free image
// model for answers. Runs in GitHub Codespaces like the Discord bot's /eyes.
// No packages needed: Node 20+ only.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

// Read .env (KEY=value lines) if it exists. Codespaces secrets also work.
if (existsSync(new URL('./.env', import.meta.url))) {
  for (const line of readFileSync(new URL('./.env', import.meta.url), 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const PORT = Number(process.env.PORT) || 8787;
const GROQ_KEY = process.env.GROQ_API_KEY?.trim();
const MODEL = process.env.GROQ_VISION_MODEL?.trim() || 'qwen/qwen3.8-27b';
const ANSWERS = Number(process.env.ANSWERS) || 30;
const MAX_BYTES = 3 * 1024 * 1024;
// A secret in the link, so only people with the link can use your free quota.
const key = randomBytes(12).toString('hex');
const page = readFileSync(new URL('./index.html', import.meta.url), 'utf8');

const PROMPT = `The image is the question area of a live category party game. Players must type a valid answer to the question; rarer valid answers score better; answers can't repeat.
First line: "Q: " followed by the question exactly as shown. If no question is visible, output only "Q: none".
Then list ${ANSWERS} correct, real answers, RAREST definitely-correct answers first, common ones last, using each answer's most standard name.
One per line in the form: answer | rarity  (rarity 1-5, 5 = very obscure, 1 = the first thing everyone says). No other text.`;

function link() {
  const name = process.env.CODESPACE_NAME;
  const domain = process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN;
  if (name && domain) return `https://${name}-${PORT}.${domain}/?key=${key}`;
  return `http://localhost:${PORT}/?key=${key}`;
}

async function ask(jpeg, res) {
  const groq = await fetch(`${process.env.GROQ_BASE || 'https://api.groq.com/openai/v1'}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${GROQ_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      stream: true,
      temperature: 0.3,
      max_completion_tokens: 1200,
      ...(MODEL.startsWith('qwen/') ? { reasoning_effort: 'none' } : {}),
      messages: [{ role: 'user', content: [
        { type: 'text', text: PROMPT },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${jpeg.toString('base64')}` } },
      ]}],
    }),
  });
  if (groq.status === 429) {
    const wait = groq.headers.get('retry-after');
    res.writeHead(429, { 'Content-Type': 'text/plain' }).end(`Groq free limit reached${wait ? `, try again in ${wait} s` : ''}.`);
    return;
  }
  if (!groq.ok) {
    const body = await groq.text().catch(() => '');
    console.log(`Groq error ${groq.status}: ${body.slice(0, 300)}`);
    res.writeHead(502, { 'Content-Type': 'text/plain' }).end(`Groq error ${groq.status}. See the terminal.`);
    return;
  }
  // Pass the answer text through as it streams in.
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  const dec = new TextDecoder();
  let buf = '';
  for await (const chunk of groq.body) {
    buf += dec.decode(chunk, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith('data:') || line === 'data: [DONE]') continue;
      try {
        const t = JSON.parse(line.slice(5)).choices?.[0]?.delta?.content;
        if (t) res.write(t);
      } catch {}
    }
  }
  res.end();
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.searchParams.get('key') !== key) { res.writeHead(404).end(); return; }
  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }).end(page);
    return;
  }
  if (req.method === 'POST' && url.pathname === '/ask') {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => { size += c.length; if (size > MAX_BYTES) req.destroy(); else chunks.push(c); });
    req.on('end', () => ask(Buffer.concat(chunks), res).catch((e) => {
      console.log(`Ask failed: ${e.message}`);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Something went wrong. See the terminal.');
    }));
    return;
  }
  res.writeHead(404).end();
}).listen(PORT, () => {
  if (!GROQ_KEY) console.log('\n!! No GROQ_API_KEY yet. Put it in the .env file, then run npm start again.\n');
  console.log(`Puffer bot is running. Open this link in Chrome:\n\n  ${link()}\n`);
});
