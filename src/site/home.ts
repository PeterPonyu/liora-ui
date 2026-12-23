import { links, name, url } from './config.ts';
import { assayName, metricGroups, metrics, modelGroups, models, organisms, studies, subjectIds, subjects, type Study } from './data.ts';
import { html, raw, type Raw } from './html.ts';
import { page } from './layout.ts';
import { frac, inline, n, o, paren, row, sup, v, w } from './math.ts';
import { long, short, view } from './names.ts';
import { metricUrl, modelUrl, studyUrl, way, wayWords, well } from './signs.ts';

/* ---- the plane one can touch */

const d = (q: string): string => frac(w('d') + v(q), w('d') + v('t'));
const equation = html`<p class="flow-eq" data-clear-ground>${inline('d x over d t equals 1', d('x'), o('='), n(1))}
${inline('d y over d t equals the larger of 0 and x minus b, times y, minus y cubed', d('y'), o('='), row(w('max'), paren(n(0), o(','), v('x'), o('−'), '<mn data-b="" class="flow-b">2.0</mn>')), v('y'), o('−'), sup(v('y'), n(3)))}</p>`;

export const stage = html`<figure class="f-stage flow" id="flow">
${equation}
<div class="flow-plane" tabindex="0" role="application" aria-label="A plane with a direction field. The arrow keys move a cross, Enter puts down a cell there." aria-describedby="flow-say"><canvas aria-hidden="true"></canvas>
<p class="flow-hint" data-clear-ground><span class="is-mouse">Click to put down a cell, drag for several.</span><span class="is-touch">Tap to put down a cell.</span></p>
<span class="flow-count" aria-hidden="true"></span><span class="flow-count" aria-hidden="true"></span></div>
<div class="flow-dial"><input class="f-slider" id="branch" type="range" min="1" max="4.5" step="0.05" value="2"></div>
<div class="flow-scale"><span>Early</span><label for="branch">Branch point <i>b</i> = <b data-b>2.0</b></label><span>Late</span></div>
<div class="flow-foot"><figcaption>Drawing: paths of a two-dimensional example equation, not data. Your browser solves the equation for every cell; the dots are equal steps in time.</figcaption>
<div class="f-row"><button class="f-btn" type="button" data-add>Add 20 cells</button><button class="f-btn is-quiet" type="button" data-empty>Clear</button></div></div>
<p class="l-hear" id="flow-say" aria-live="polite"></p>
</figure>`;

/* ---- the benchmark on one page */

const modelColumn = html`<div class="l-col" data-kind="methods"><h3><a href="${url('/models/')}"><span data-quality-count="models">${models.length}</span> models</a></h3>
<p><a class="f-link" href="${url('/models/')}">Compare them in a table</a></p>
${modelGroups.map((g) => html`<h4>${g.label}</h4>
<ul class="l-names">${models.filter((m) => m.category === g.id).map((m) => html`<li data-takes="${m.modalitySupport.join(' ')}"><a href="${modelUrl(m)}">${m.modalitySupport.map(well)}${m.name}</a></li>`)}</ul>`)}</div>`;

const oneMetric = (m: (typeof metrics)[number], text: Raw | string): Raw => html`<li><a href="${metricUrl(m)}" title="${m.name}, ${wayWords(m)}">${way(m)}${text}</a></li>`;
const metricColumn = html`<div class="l-col" data-kind="metrics"><h3><a href="${url('/metrics/')}"><span data-quality-count="metrics">${metrics.length}</span> metrics</a></h3>
<p><a class="f-link" href="${url('/metrics/')}">See what each one looks at</a></p>
${metricGroups.map((g) => {
  const own = metrics.filter((m) => m.category === g.id);
  if (g.id === 'embedding') return html`<h4>${g.label}</h4><ul class="l-names is-pairs">${own.filter((m) => view(m.id) === 'UMAP').map((m) => {
    const twin = own.find((t) => t.id === m.id.replace('umap', 'tsne'))!;
    return html`<li>${way(m)}${short[m.id]!}<a href="${metricUrl(m)}" aria-label="${short[m.id]!}, UMAP">UMAP</a><a href="${metricUrl(twin)}" aria-label="${short[m.id]!}, t-SNE">t-SNE</a></li>`;
  })}</ul>`;
  return html`<h4>${g.label}</h4><ul class="l-names${g.id === 'runtime' ? '' : ' is-two'}">${own.map((m) => oneMetric(m, g.id === 'clustering' ? html`${short[m.id]!} <span>${long[m.id]!}</span>` : short[m.id]!))}</ul>`;
})}</div>`;

const sign = (x: Study): Raw => html`<li data-takes="${x.assay}"><a href="${studyUrl(x)}" aria-label="${x.accession}, ${x.organism}, ${x.title}" data-say="${x.title}" data-id="${x.accession}" data-more="${x.organism}, ${assayName[x.assay]}">${well(x.assay)}</a></li>`;
const dataColumn = html`<div class="l-col" data-kind="data"><h3><a href="${url('/datasets/')}"><span data-quality-count="datasets">${studies.length}</span> data sets</a></h3>
<p><a class="f-link" href="${url('/datasets/')}">Search them in a table</a></p>
<div class="l-subjects">${subjectIds.map((s) => { const own = studies.filter((x) => x.subject === s); return html`<div><h4>${subjects[s].label} <span class="f-num">${own.length}</span></h4>
<ul class="l-species">${organisms.map((o) => [o, own.filter((x) => x.organism === o)] as const).filter(([, some]) => some.length).map(([o, some]) => html`<li><span>${o === 'Human and mouse' ? 'Both' : o}</span><ul class="l-wells">${some.map(sign)}</ul></li>`)}</ul></div>`; })}</div>
<p class="l-say" aria-hidden="true">Point at a sign to read the title of the study.</p></div>`;

const benchmark = html`<section class="f-section" id="benchmark"><div class="f-wrap">
<div class="l-top"><div><h2>The benchmark on one page</h2>
<p class="l-intro">Each name opens its record. The signs say which data a model takes: <span class="f-tag">${well('rna')}RNA</span> or <span class="f-tag">${well('atac')}ATAC.</span> The results are in the <a class="f-link" href="${links.article}">article</a>.</p></div>
<div class="f-seg" role="group" aria-label="Show" data-kind="data" hidden><button type="button" aria-pressed="true" data-only="">All</button><button type="button" aria-pressed="false" data-only="rna">${well('rna')}RNA</button><button type="button" aria-pressed="false" data-only="atac">${well('atac')}ATAC</button></div></div>
<div class="l-map">${modelColumn}${metricColumn}${dataColumn}</div>
</div></section>`;

/* ---- the method, its code and its article */

/** LAIOR drawn like the models of the benchmark: the band narrows where fewer numbers describe a cell. */
const part = (text: string, from: number, to: number, more: Raw | string = '', net = false): Raw => html`<li${net ? raw(' class="is-net"') : ''} style="--a:${from};--b:${to}"><i></i>${more}<span>${text}</span></li>`;
const strokes = raw(`<svg viewBox="0 0 150 34" preserveAspectRatio="none" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [-1, 0, 1].map((j) => { const x = 13 + i * 17.7, y = 17 + j * 10, turn = j * (i < 3 ? 1 - i : (i - 2) * -.55) * 2.4; return `M${x - 5} ${(y - turn).toFixed(1)}L${x + 5} ${(y + turn).toFixed(1)}`; })).map((d) => `<path d="${d}" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`);
const drawn = html`<figure class="l-neck"><div role="img" aria-label="LAIOR: the counts of a cell, an encoder, ten numbers with a direction field, two numbers, ten numbers again, a decoder and the rebuilt counts. The Lorentz distance compares the ten numbers before and after the two."><ol class="l-flow">${part('Counts', 1, 1)}${part('Encoder', 1, .32, '', true)}${part('10 numbers', .32, .32, strokes)}${part('2', .1, .1)}${part('10', .32, .32)}${part('Decoder', .32, 1, '', true)}${part('Counts', 1, 1)}<li class="l-bridge">Lorentz distance</li></ol></div>
<figcaption>Drawing: the steps of the model, not data. In full colour: the encoder and the decoder.</figcaption></figure>`;

const code = `import scanpy as sc
from laior import LAIOR

adata = sc.read_h5ad("data.h5ad")
model = LAIOR(adata, layer="counts", use_ode=True)
model.fit(epochs=100)

latent = model.get_latent()  # ten numbers per cell
time = model.get_time()      # a time from 0 to 1 per cell`;

const reference = 'Fu Z, Fu J, Zhang K, Ran T and Chen C (2026) LAIOR: a hyperbolic neural ODE variational framework for interpretable single-cell manifold learning and trajectory inference. Front. Genet. 17:1838613. doi: 10.3389/fgene.2026.1838613';
const bibtex = `@article{fu2026laior,
  author  = {Fu, Zeyu and Fu, Jiawei and Zhang, Keyang and Ran, Tianfei and Chen, Chunlin},
  title   = {{LAIOR}: a hyperbolic neural {ODE} variational framework for interpretable single-cell manifold learning and trajectory inference},
  journal = {Frontiers in Genetics},
  volume  = {17},
  pages   = {1838613},
  year    = {2026},
  doi     = {10.3389/fgene.2026.1838613}
}`;

const method = html`<section class="f-section" id="code"><div class="f-wrap f-two is-even" data-kind="code">
<div class="f-text" data-kind="methods"><h2>What LAIOR does</h2>
${drawn}
<p>LAIOR is a variational autoencoder. It turns the counts of a cell into ten latent numbers and rebuilds the counts from them. Three additions shape the latent space.</p>
<p><b>A direction field.</b> A small network gives d<i>z</i>/d<i>t</i>, the change of the latent numbers at every point and time. LAIOR reads a time between 0 and 1 for each cell, follows the field from the earliest cell to the latest, and learns to keep the cells near that path. This is what the name neural ODE stands for.</p>
<p><b>A hyperbolic distance.</b> The ten numbers also pass through a layer of only two. The Lorentz distance between both versions is part of the loss and favours a tree-like order of the cells.</p>
<p><b>Attention, if wanted.</b> The encoder is a transformer or a small dense network. The decoder models raw counts, for RNA and for ATAC.</p></div>
<div><h2>Run it on your own data</h2>
<pre class="f-code l-code" tabindex="0" aria-label="Install">pip install laior</pre>
<pre class="f-code l-code" tabindex="0" aria-label="Example in Python">${code}</pre>
<p class="l-under">Python 3.9 or newer. The layer must hold raw counts. The direction field is off until you set <code>use_ode=True</code>. All settings are in the <a class="f-link" href="${links.code}#readme">README</a>; the package is on <a class="f-link" href="${links.package}">PyPI</a> and archived as <a class="f-link" href="https://doi.org/${links.packageDoi}">doi:${links.packageDoi}</a>.</p></div>
</div>
<div class="f-wrap l-cite" data-kind="code"><h2>The article</h2>
<div><p class="f-text" id="reference">Fu Z, Fu J, Zhang K, Ran T and Chen C (2026) LAIOR: a hyperbolic neural ODE variational framework for interpretable single-cell manifold learning and trajectory inference. <i>Front. Genet.</i> 17:1838613. doi: <a href="${links.article}">${links.articleDoi}</a></p>
<p class="l-under">Open access. It reports the results on 118 data sets; 66 of them have a record here.</p>
<div class="f-row"><a class="f-btn" href="${links.article}">Read the article</a><button class="f-btn is-quiet" type="button" data-copy="${reference}" hidden>Copy the reference</button><button class="f-btn is-quiet" type="button" data-copy="${bibtex}" hidden>Copy BibTeX</button></div></div></div>
</section>`;

export const home = (): string => page({
  path: '/',
  title: `${name}: 23 models, 66 data sets and 24 metrics`,
  description: 'Put down a cell and watch its path through a direction field. Then look up the 23 models, 66 data sets and 24 metrics around LAIOR.',
  scripts: ['flow', 'home'],
  body: html`<div class="f-wrap" data-kind="methods">
<div class="f-head-block"><h1>Put down a cell and watch where it goes</h1>
<p class="f-lead">LAIOR is a neural network that learns a direction field like this one from single-cell data. Below are the models it was compared with, the data sets and the metrics.</p></div>
${stage}
</div>
${benchmark}
${method}`,
});
