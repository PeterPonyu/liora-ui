/** npm run build: writes every page of the site to out/. No framework; only Node is needed. */

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { metrics, models, studies } from './src/site/data.ts';
import { studyList, studyPage, studyTable } from './src/site/datasets.ts';
import { home } from './src/site/home.ts';
import { metricList, metricPage } from './src/site/metrics.ts';
import { missing } from './src/site/missing.ts';
import { modelList, modelPage } from './src/site/models.ts';
import { pictures } from './src/site/pictures.ts';

const out = new URL('./out/', import.meta.url);

const pages = (): [string, string][] => [
  ['/', home()],
  ['/models/', modelList()], ...models.map((m): [string, string] => [`/models/${m.id}/`, modelPage(m)]),
  ['/metrics/', metricList()], ...metrics.map((m): [string, string] => [`/metrics/${m.id}/`, metricPage(m)]),
  ['/datasets/', studyList()], ...studies.map((d): [string, string] => [`/datasets/${d.slug}/`, studyPage(d)]),
  // GitHub Pages shows 404.html; the other two addresses existed before
  ...['/404.html', '/404/', '/_not-found/'].map((path): [string, string] => [path, missing(path)]),
];

export const build = (): number => {
  rmSync(out, { recursive: true, force: true });
  cpSync(new URL('./public/', import.meta.url), out, { recursive: true });
  for (const f of readdirSync(new URL('./src/client/', import.meta.url))) cpSync(new URL(`./src/client/${f}`, import.meta.url), new URL(f, out));
  cpSync(new URL('./src/style/site.css', import.meta.url), new URL('site.css', out));
  const all = pages();
  for (const [path, text] of [...all, ['/laior-datasets.csv', studyTable()], ['/.nojekyll', ''], ...(process.env.PICTURES ? pictures() : [])]) {
    const file = new URL(`.${path}${path!.endsWith('/') ? 'index.html' : ''}`, out);
    mkdirSync(dirname(file.pathname), { recursive: true });
    writeFileSync(file, text!);
  }
  return all.length;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`${build()} pages in out/`);
