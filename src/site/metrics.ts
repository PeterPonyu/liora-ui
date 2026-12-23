import { url } from './config.ts';
import { metricGroups, metrics } from './data.ts';
import { drawing, examples } from './drawings.ts';
import { fine, html, raw, type Raw } from './html.ts';
import { page } from './layout.ts';
import { texts } from './metric-texts.ts';
import { short, view } from './names.ts';
import { around, metricUrl, way, wayWords } from './signs.ts';
import type { Metric } from '../types/models.ts';

/** "Normalized Mutual Information" becomes "Normalized mutual information"; names and abbreviations keep their capitals. */
export const sentence = (t: string): string => t.split(' ').map((x, i) => i === 0 || /^(UMAP|t-SNE|Rand|Davies-Bouldin|Calinski-Harabasz)$/.test(x) ? x : x.toLowerCase()).join(' ').replace('-Based', '-based');

const end = (x: number | null): string => x === null ? 'no limit' : String(x).replace('-', '−');
/** The range as a line; the dot is the good end. Marks: the values of the two drawings. */
const scale = (m: Metric, marks: (number | null)[] = []): Raw => {
  const { min, max } = m.range!, open = max === null, good = m.betterDirection === 'higher', at = (x: number): number => max === null ? 0 : (x - min) / (max - min) * 100;
  return html`<span class="l-range" role="img" aria-label="From ${end(min)} to ${end(max)}, ${wayWords(m)}"><b aria-hidden="true">${end(min)}</b><i aria-hidden="true" class="${good ? 'is-high' : 'is-low'}${open ? ' is-open' : ''}">${marks.filter((x) => x !== null && !open).map((x) => raw(`<u style="left:${at(x!).toFixed(1)}%"></u>`))}</i><b aria-hidden="true">${open ? '∞' : end(max)}</b></span>`;
};
const pair = (id: string): Raw => { const e = examples(id); return html`${e.map((x) => html`<span>${raw(drawing(x.art, true))}</span>`)}`; };

/* ---- the list */

const about: Record<string, string> = {
  clustering: 'Cells are grouped by K-means in the latent space of a model. NMI and ARI compare these clusters with reference groups; in the article these are K-means clusters of the expression matrix, not cell types. ASW, DAV and CAL look at the clusters themselves, COR at the latent numbers.',
  embedding: 'A latent space has ten numbers per cell, a picture has two. These metrics ask how much of the latent space is still true in its UMAP or t-SNE view.',
  intrinsic: 'These metrics need no labels. They look at how the variance of the cells is spread over the directions of the latent space, from the longest to the shortest.',
  runtime: 'Seconds by the clock.',
};
const rowOf = (m: Metric, twin?: Metric): Raw => {
  const t = texts[m.id]!, title = twin ? short[m.id]! : sentence(m.name);
  return html`<li class="l-metric"><a class="l-pair" href="${metricUrl(m)}" tabindex="-1" aria-hidden="true">${pair(m.id)}</a>
<div class="l-what"><h3>${twin ? title : html`<a href="${metricUrl(m)}">${title}</a>`}${m.category === 'clustering' ? html` <span>${m.shortName}</span>` : ''}</h3>
<p>${t.look.replace(/ UMAP(?= view| metrics)/, '')}</p>${twin ? html`<p class="l-both"><a href="${metricUrl(m)}" aria-label="${title}, UMAP">UMAP</a><a href="${metricUrl(twin)}" aria-label="${title}, t-SNE">t-SNE</a></p>` : ''}</div>
<div class="l-formula">${t.formula ? raw(t.formula.text.replace(/<mtext>UMAP<\/mtext>/g, '<mtext>view</mtext>').replace('in the UMAP', 'in the')) : html`<p>${t.how}</p>`}</div>
<div class="l-reach">${scale(m)}<span>${way(m)}${wayWords(m)}</span></div></li>`;
};

export const metricList = (): string => page({
  path: '/metrics/',
  title: 'The 24 metrics',
  picture: 'metrics',
  description: 'What each of the 24 metrics looks at: a drawing of a low and a high value, the formula, the range and the better direction.',
  scripts: ['pick'],
  body: html`<div class="f-wrap" data-kind="metrics">
<div class="f-head-block"><h1>What the 24 metrics look at</h1>
<p class="f-lead">Two drawings for each metric: an example with a low value and one with a high value. The formula, the range and the better direction stand beside them.</p></div>
<div class="f-seg l-pick" role="group" aria-label="Show" hidden><button type="button" aria-pressed="true" data-pick="">All 24</button>${metricGroups.map((g) => html`<button type="button" aria-pressed="false" data-pick="${g.id}">${g.label} ${metrics.filter((m) => m.category === g.id).length}</button>`)}</div>
${metricGroups.map((g) => {
  const own = metrics.filter((m) => m.category === g.id), rows = g.id === 'embedding' ? own.filter((m) => view(m.id) === 'UMAP').map((m) => rowOf(m, own.find((t) => t.id === m.id.replace('umap', 'tsne')))) : own.map((m) => rowOf(m));
  return html`<section class="l-group" id="${g.id}" data-group="${g.id}"><div class="l-group-head"><h2>${g.label}</h2><p class="f-text">${about[g.id]!}</p></div>
<div class="l-heads" aria-hidden="true"><span>Low value</span><span>High value</span><span>Metric</span><span>${g.id === 'runtime' ? 'Measured as' : 'Formula'}</span><span>Range</span></div>
<ul class="l-metrics">${rows}</ul></section>`;
})}
<p class="l-under f-section">The drawings are made from invented cells, not from data. Each pair shows the same metric, computed by the formula beside it.</p>
</div>`,
});

/* ---- one metric */

const number = (x: number): string => (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace('-', '−').replace(/^−0\.00$/, '0.00');

export const metricPage = (m: Metric): string => {
  const t = texts[m.id]!, e = examples(m.id), g = metricGroups.find((x) => x.id === m.category)!, title = sentence(m.name), v = view(m.id);
  const twin = v ? metrics.find((x) => x.id === (v === 'UMAP' ? m.id.replace('umap', 'tsne') : m.id.replace('tsne', 'umap')))! : null;
  const panel = (i: 0 | 1, text: string, word: string): Raw => html`<div class="l-panel"><div class="${e[i].above ? 'l-double' : ''}">${e[i].above ? raw(drawing(e[i].above!)) : ''}${raw(drawing(e[i].art))}</div>
<p class="l-value"><b>${e[i].value === null ? word : number(e[i].value!)}</b> ${e[i].value === null ? '' : word.toLowerCase()}</p><p>${fine(text)}</p></div>`;
  return page({
    path: `/metrics/${m.id}/`,
    title: m.category === 'clustering' ? `${title}, ${m.shortName}` : title,
    picture: 'metrics',
    description: `${t.look} ${m.unit === 'seconds' ? 'In seconds' : `From ${end(m.range!.min)} to ${end(m.range!.max)}`}, ${wayWords(m)}. Formula and two drawn examples.`.replace('−', '-'),
    body: html`<div class="f-wrap" data-kind="metrics">
<div class="f-head-block"><h1>${title}${m.category === 'clustering' ? html` <span class="l-short">${m.shortName}</span>` : ''}</h1><p class="f-lead">${t.look}</p></div>
<figure class="f-stage"><div class="l-panels">${panel(0, t.low, 'Low')}${panel(1, t.high, 'High')}</div>
<div class="l-scale">${scale(m, e.map((x) => x.value))}<p>${way(m)}${wayWords(m)}</p></div>
<figcaption>Drawing from invented cells, not data.${e[0].value === null ? '' : ' The two values are computed from the drawn examples with the formula below' + (m.range!.max === null ? '.' : ' and marked on the line.')}</figcaption></figure>
<div class="f-section f-two is-even">
<div class="f-text"><h2>${t.formula ? 'Formula' : 'How it is measured'}</h2>${t.formula ? html`<div class="l-big">${t.formula}</div>` : ''}<p>${fine(t.how)}</p>
${t.signs.length ? html`<dl class="l-signs">${t.signs.map(([s, x]) => html`<div><dt>${s}</dt><dd>${fine(x)}</dd></div>`)}</dl>` : ''}</div>
<div><h2>How to read it</h2><p class="f-text l-read">${t.read}</p>
<dl class="f-facts"><div><dt>Group</dt><dd><a href="${url(`/metrics/?category=${g.id}`)}">${g.label}</a></dd></div><div><dt>Range</dt><dd>${end(m.range!.min)} to ${end(m.range!.max)}</dd></div><div><dt>Better</dt><dd>${m.betterDirection === 'higher' ? 'Higher' : 'Lower'}</dd></div>${m.unit === 'seconds' ? html`<div><dt>Unit</dt><dd>Seconds</dd></div>` : ''}${twin ? html`<div><dt>The same for ${v === 'UMAP' ? 't-SNE' : 'UMAP'}</dt><dd><a href="${metricUrl(twin)}">${sentence(twin.name)}</a></dd></div>` : ''}</dl></div></div>
${around(metrics, m, metricUrl, (x) => sentence(x.name), 'Metrics')}
</div>`,
  });
};
