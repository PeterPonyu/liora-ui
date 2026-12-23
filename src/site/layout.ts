/** The frame of every page: head, header, foot and the strip that links the public sites. */

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { links, name, site, url } from './config.ts';
import { html, raw, type Part, type Raw } from './html.ts';

export type Kind = 'data' | 'metrics' | 'methods' | 'code';

const seen = new Map<string, string>();
/** Address of a style or script with a mark of its content, so that a browser never mixes two editions. */
const file = (path: string, source: string): string => {
  if (!seen.has(source)) seen.set(source, createHash('sha256').update(readFileSync(new URL(`../../${source}`, import.meta.url))).digest('hex').slice(0, 8));
  return `${url(path)}?v=${seen.get(source)}`;
};
export const script = (n: string): Raw => html`<script src="${file(`/${n}.js`, `src/client/${n}.js`)}" defer></script>`;

const nav: { path: string; label: string; kind: Kind }[] = [
  { path: '/models/', label: 'Models', kind: 'methods' },
  { path: '/metrics/', label: 'Metrics', kind: 'metrics' },
  { path: '/datasets/', label: 'Data sets', kind: 'data' },
  { path: '/#code', label: 'Paper and code', kind: 'code' },
];

export interface Page {
  path: string;
  title: string;
  description: string;
  /** Preview picture in public/og. */
  picture?: 'site' | 'models' | 'metrics' | 'datasets';
  body: Part;
  /** Names of the scripts in src/client that the page needs. */
  scripts?: string[];
  /** The page shows the plate of all studies (/assets/chain/plate.js of the home page). */
  plate?: boolean;
  /** Not for search engines: the page for addresses that do not exist. */
  hidden?: boolean;
}

const words = { site: 'A plane with a direction field and the paths of cells, which split into two branches', models: 'Table of the 23 models beside LAIOR', metrics: 'The 24 metrics in four groups', datasets: 'The 66 data sets, one sign each' };

export const page = ({ path, title, description, picture = 'site', body, scripts = [], plate, hidden }: Page): string => {
  const full = path === '/' ? title : `${title} | ${name}`;
  const image = `${site}/og/${picture}.png`;
  return html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${full}</title>
<meta name="description" content="${description}">
<script src="${file('/theme.js', 'public/theme.js')}"></script>
<link rel="icon" href="${url('/favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${url('/fonts/atkinson-hyperlegible-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${url('/fonts/atkinson-hyperlegible-latin-700-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${file('/family.css', 'public/family.css')}">
<link rel="stylesheet" href="${file('/site.css', 'src/style/site.css')}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0d1116" media="(prefers-color-scheme: dark)">
${hidden ? html`<meta name="robots" content="noindex">` : html`<link rel="canonical" href="${site}${path}">
<meta property="og:url" content="${site}${path}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${name}">
<meta property="og:title" content="${full}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${words[picture]}">
<meta name="twitter:card" content="summary_large_image">
</head>
<body class="f-page">
<a class="f-skip" href="#main">Skip to the content</a>
<header class="f-head"><div class="f-wrap">
<a class="f-brand" href="${url('/')}"><img src="${url('/favicon.svg')}" alt="" width="30" height="30">${name}</a>
<nav class="f-nav" aria-label="Site">${nav.map((n) => html`<a href="${url(n.path)}" data-kind="${n.kind}"${path === n.path ? raw(' aria-current="page"') : path.startsWith(n.path) ? raw(' aria-current="true"') : ''}>${n.kind === 'code' ? html`<span class="l-long">${n.label}</span><span class="l-brief" aria-hidden="true">Code</span>` : n.label}</a>`)}</nav>
<button class="f-theme" type="button" data-theme-toggle aria-label="Light or dark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button>
</div></header>
<main id="main">
${body}
</main>
<footer class="f-foot"><div class="f-wrap"><a href="${links.home}">Zeyu Fu</a><a href="${links.scportal}">SCPortal</a><a href="${links.article}">Article, doi:${links.articleDoi}</a><a href="${links.code}">Code of LAIOR</a><a href="${links.here}">Code of this site</a><a href="${links.here}/blob/main/LICENSE">MIT licence</a><a href="${url('/earlier/')}">Earlier version of this site</a></div></footer>
${scripts.map(script)}${plate ? raw('<script src="/assets/chain/plate.js" defer></script>') : ''}<script src="/assets/chain/chain.js" defer></script>
</body>
</html>
`.text;
};
