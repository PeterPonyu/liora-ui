/** The four preview pictures of public/og, as pages of 1200 x 630. PICTURES=1 npm run build writes them to out/og/*.html;
    take a picture of each one (with reduced motion, so that the paths are finished) and save it as public/og/<name>.png,
    below 200 KB. The pages are not part of the public site. */

import { url } from './config.ts';
import { models, studies, traits } from './data.ts';
import { drawing, examples } from './drawings.ts';
import { stage } from './home.ts';
import { html, raw, type Raw } from './html.ts';
import { script } from './layout.ts';
import { well } from './signs.ts';

const frame = (kind: string, title: string, art: Raw, more: Raw | string = ''): string => html`<!doctype html>
<html lang="en" data-theme="light"><head><meta charset="utf-8"><title>${title}</title><link rel="stylesheet" href="${url('/family.css')}"><link rel="stylesheet" href="${url('/site.css')}">
<style>.og{width:1200px;height:630px;overflow:hidden;position:relative;padding:44px 60px 0}.og h1{font-size:66px;max-width:none}.og .from{position:absolute;top:auto;bottom:30px;left:60px;display:flex;align-items:center;gap:14px;font-weight:700;font-size:26px}.og .from img{width:40px;height:40px}
.og .flow{position:absolute;left:0;right:0;top:142px;bottom:0;clip-path:none;padding:0}.og .flow-plane{height:488px}.og :is(.flow-eq,.flow-hint,.flow-dial,.flow-scale,.flow-foot,.flow-count){display:none}.og.is-flow h1{font-size:57px;white-space:nowrap}.og.is-flow .from{background:var(--panel);padding:8px 16px 8px 10px;left:44px;bottom:22px;border-radius:8px}
.og table{border-collapse:collapse;margin-top:30px}.og td{padding:0 8px 14px 0}.og td .f-well{display:block;width:33px;height:33px}.og th{font-size:24px;text-align:right;padding:0 18px 14px 0;font-weight:700}
.og .pairs{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 26px;margin-top:30px}.og .wells{display:grid;grid-template-columns:repeat(17,1fr);gap:15px;margin-top:48px}.og .wells .f-well{width:auto;height:auto;aspect-ratio:1}</style></head>
<body class="f-page"><div class="og${kind === 'site' ? ' is-flow' : ''}" data-kind="${kind === 'site' ? 'methods' : kind}"><h1>${title}</h1>${art}<p class="from"><img src="${url('/favicon.svg')}" alt="">LAIOR Benchmarks</p></div>${more}</body></html>`.text;

export const pictures = (): [string, string][] => [
  ['/og/site.html', frame('site', 'Put down a cell and watch where it goes', stage, script('flow'))],
  ['/og/models.html', frame('methods', 'The 23 models beside LAIOR', html`<table>${traits.map((t) => html`<tr><th>${t.label}</th>${models.map((m) => html`<td><i class="f-well${t.has(m) ? '' : ' l-none'}"></i></td>`)}</tr>`)}</table>`)],
  ['/og/metrics.html', frame('metrics', 'What the 24 metrics look at', html`<div class="pairs">${['nmi', 'asw', 'cal', 'umap_q_local', 'umap_distance_correlation', 'participation_ratio', 'cor', 'ari'].map((id) => raw(drawing(examples(id)[1].art, true)))}</div>`)],
  ['/og/datasets.html', frame('data', '66 public data sets', html`<div class="wells">${studies.map((d) => well(d.assay))}</div>`)],
];
