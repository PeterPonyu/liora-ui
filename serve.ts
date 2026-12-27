/** npm run dev: builds the site and shows it at http://localhost:4173/liora-ui/. Node starts it again when a page module changes;
    scripts and styles are read afresh on every request. */

import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { base } from './src/site/config.ts';
import { build } from './build.ts';

const types: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.csv': 'text/csv; charset=utf-8' };
const port = Number(process.env.PORT ?? 4173);
build();

createServer(async (request, answer) => {
  const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname), local = path.startsWith(`${base}/`) ? path.slice(base.length) : null;
  const send = async (file: string, code = 200): Promise<void> => { const text = await readFile(new URL(file, import.meta.url)); answer.writeHead(code, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(text); };
  if (local === null || local.includes('..')) { answer.writeHead(302, { location: `${base}/` }).end(); return; }
  const tries = [`./src/client${local}`, `./src/style${local}`, `./out${local.endsWith('/') ? `${local}index.html` : local}`, `./out${local}/index.html`];
  for (const file of tries) { try { await send(file); return; } catch { /* the next one */ } }
  await send('./out/404.html', 404);
}).listen(port, () => console.log(`http://localhost:${port}${base}/`));
