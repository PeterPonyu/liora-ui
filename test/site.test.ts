/** Checks of the built pages (npm test builds first). */

import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { base, repo } from '../src/site/config.ts';
import { metrics, models, studies } from '../src/site/data.ts';

const out = new URL('../out/', import.meta.url), origin = 'https://peterponyu.github.io';
const files = readdirSync(out, { recursive: true, encoding: 'utf8' }).filter((f) => statSync(new URL(f, out)).isFile());
const pages = files.filter((f) => f.endsWith('.html')).map((f) => ({ file: f, path: `/${f.replace(/index\.html$/, '')}`, text: readFileSync(new URL(f, out), 'utf8') }));
const open = pages.filter((p) => !p.text.includes('content="noindex"'));
const all = (text: string, pattern: RegExp): string[] => [...text.matchAll(pattern)].map((m) => m[1]!);
const one = (text: string, pattern: RegExp, where: string): string => { const found = all(text, pattern); assert.equal(found.length, 1, `${where}: ${found.length} x ${pattern}`); return found[0]!; };
const words = (text: string): string => text.replace(/<(script|style)\b.*?<\/\1>/gs, ' ').replace(/<[^>]+>/g, ' ');

test('every address of the first version of this site still opens', () => {
  for (const path of readFileSync(new URL('./addresses.txt', import.meta.url), 'utf8').trim().split('\n')) assert.ok(existsSync(new URL(`.${path}${path.endsWith('/') ? 'index.html' : ''}`, out)), path);
});

test('the benchmark is complete: 23 models, 66 data sets, 24 metrics', () => {
  assert.deepEqual([models.length, studies.length, metrics.length], [23, 66, 24]);
  assert.deepEqual([studies.filter((d) => d.assay === 'rna').length, studies.filter((d) => d.assay === 'atac').length], [48, 18]);
  assert.equal(studies.find((d) => d.accession === 'GSE165784')!.species, 'Homo sapiens'); // as in its GEO record; it said Mus musculus until December 2026
  for (const [folder, items] of [['models', models.map((m) => m.id)], ['metrics', metrics.map((m) => m.id)], ['datasets', studies.map((d) => d.slug)]] as const) {
    const text = pages.find((p) => p.path === `/${folder}/`)!.text;
    for (const id of items) assert.ok(text.includes(`href="${base}/${folder}/${id}/"`), `${folder}/${id} is not in its list`);
  }
});

test('the start page has what the quality check of peterponyu.github.io looks for', () => {
  const { text } = pages.find((p) => p.path === '/')!;
  assert.match(text, /<title>[^<]*LAIOR Benchmarks/);
  for (const href of [`${origin}/`, `${origin}/scportal/`, `${base}/models/`, `${base}/datasets/`, `${base}/metrics/`]) assert.ok(text.includes(`href="${href}"`), href);
  for (const [what, n] of [['models', 23], ['datasets', 66], ['metrics', 24]]) assert.ok(text.includes(`data-quality-count="${what}">${n}<`), String(what));
});

test('links between the pages lead somewhere', () => {
  const missing = new Set<string>();
  for (const p of pages) for (const target of all(p.text, /(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(target) || target.startsWith('/assets/') || target === `${base}/earlier/`) continue; // the strip and the earlier version are published elsewhere
    const [address, anchor] = target.split('#') as [string, string?], [path] = address.split('?') as [string];
    const own = path === '' ? p.path : path.startsWith(`${base}/`) ? path.slice(base.length) : null;
    const file = own === null ? null : `${own.slice(1)}${own.endsWith('/') ? 'index.html' : ''}`;
    if (file === null || !files.includes(file)) missing.add(`${p.path}: ${target}`);
    else if (anchor && !readFileSync(new URL(file, out), 'utf8').includes(`id="${anchor}"`)) missing.add(`${p.path}: ${target} (no such place)`);
  }
  assert.deepEqual([...missing], []);
});

test('title, description, address and picture', () => {
  const seen = new Map<string, string>();
  for (const { path, text } of open) {
    const title = one(text, /<title>([^<]+)<\/title>/g, path), about = one(text, /<meta name="description" content="([^"]+)"/g, path), address = `${origin}/${repo}${path}`;
    assert.ok(title.length <= 90 && about.length > 40 && about.length < 160, `${path}: ${title.length}, ${about.length}`);
    for (const x of [title, about]) { assert.ok(!seen.has(x), `${path} and ${seen.get(x)}: ${x}`); seen.set(x, path); }
    assert.equal(one(text, /<link rel="canonical" href="([^"]+)"/g, path), address);
    assert.equal(one(text, /<meta property="og:url" content="([^"]+)"/g, path), address);
    const picture = one(text, /<meta property="og:image" content="([^"]+)"/g, path); assert.ok(picture.startsWith(`${origin}/${repo}/`));
    assert.ok(statSync(new URL(picture.slice(`${origin}/${repo}/`.length), out)).size < 200_000, picture);
  }
});

test('one main heading, no level left out, a description for every drawing', () => {
  for (const { path, text } of pages) {
    const levels = all(text, /<h([1-6])\b/g).map(Number);
    assert.equal(levels.filter((l) => l === 1).length, 1, path); assert.equal(levels[0], 1, path);
    levels.forEach((l, i) => assert.ok(i === 0 || l <= levels[i - 1]! + 1, `${path}: h${levels[i - 1]} is followed by h${l}`));
    assert.match(text, /<html lang="en"/); assert.match(text, /<main id="main"/);
    for (const svg of all(text, /(<svg\b[^>]*>)/g)) assert.match(svg, /aria-hidden="true"|role="img"[^>]*aria-label="[^"]+"|aria-label="[^"]+"[^>]*role="img"/, `${path}: ${svg}`);
    for (const img of all(text, /(<img\b[^>]*>)/g)) assert.match(img, /\balt="/, path);
  }
});

test('nothing is loaded from another host, and nothing private is on a page', () => {
  for (const { path, text } of pages) {
    for (const tag of all(text, /(<(?:script|img|link|iframe|source)\b[^>]*>)/g)) if (!/rel="canonical"/.test(tag)) assert.doesNotMatch(tag, /(?:src|href)="(?:https?:)?\/\//, path);
    assert.doesNotMatch(text, /\/home\/|localhost|127\.0\.0\.1|sk-[A-Za-z0-9]{8}/, path);
  }
  for (const f of files.filter((x) => /\.(css|js)$/.test(x))) assert.doesNotMatch(readFileSync(new URL(f, out), 'utf8'), /url\(["']?(?:https?:)?\/\/|fetch\(["'`]https?:|@import/, f);
});

test('plain words', () => {
  const unwanted = /\b(leaf|public-safe|canonical|landing-only|flagship|withheld|HOLD|VERIFIED|redacted|publication-grade|polished|truthful|curated|comprehensive|powerful|seamless(ly)?|state-of-the-art|undefined|NaN|null)\b|\[object/;
  // the texts of the studies are quoted from their records
  for (const { path, text } of pages.filter((p) => !p.path.startsWith('/datasets/'))) assert.doesNotMatch(words(text), unwanted, path);
  for (const { path, text } of pages.filter((p) => p.path.startsWith('/datasets/'))) assert.doesNotMatch(words(text), /\b(undefined|NaN)\b|\[object/, path);
});

test('the pages stay light', () => {
  const size = (f: string): number => statSync(new URL(f, out)).size;
  assert.ok(files.filter((f) => f.endsWith('.js')).reduce((n, f) => n + size(f), 0) < 30_000, 'JavaScript');
  for (const p of pages) assert.ok(p.text.length < 160_000, `${p.path}: ${p.text.length}`);
});
