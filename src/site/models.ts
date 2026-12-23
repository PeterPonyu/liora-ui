import { links, url } from './config.ts';
import { groupOf, modelGroups, models, spaceOf, studies, traits, wrapperOf } from './data.ts';
import { html, list, raw, type Raw } from './html.ts';
import { page } from './layout.ts';
import { around, modelUrl, takes, well } from './signs.ts';
import type { Model } from '../types/models.ts';

/* ---- the table */

const mark = (yes: boolean): Raw => yes ? raw('<i class="f-well"></i><span class="l-hear">yes</span>') : raw('<i class="f-well l-none"></i><span class="l-hear">no</span>');
const trait = (label: string, yes: boolean): Raw => html`<td class="l-trait${yes ? ' is-yes' : ''}" data-v="${yes ? 0 : 1}" data-label="${label}">${mark(yes)}</td>`;
const author = (m: Model): string => m.publications[0]!.authors!.replace(/ et al\.$/, '');
const sort = (label: string, more = ''): Raw => html`<button type="button" data-sort${more ? html` title="${more}"` : ''}>${label}</button>`;

const own = ['decoder', 'curved', 'ode'];
const laior = html`<tr class="l-own"><td class="is-id is-main"><a href="${url('/#code')}">LAIOR</a></td><td class="l-group-cell">Trajectory</td><td class="is-num" data-label="latent numbers">10</td>${traits.map((t) => trait(t.label, own.includes(t.id)))}<td class="l-takes-cell"><span class="l-takes">${well('rna')}${well('atac')}</span><span class="l-hear">RNA and ATAC</span></td><td class="l-first">Fu, 2026</td></tr>`;
const row = (m: Model): Raw => html`<tr data-group="${m.category}" data-type="${m.modalitySupport.join(' ')}" data-more="${[m.displayName, m.description, ...m.tags].join(' ')}"><td class="is-id is-main"><a href="${modelUrl(m)}">${m.name}</a></td><td class="l-group-cell" data-v="${modelGroups.indexOf(groupOf(m))}">${groupOf(m).label}</td><td class="is-num" data-label="latent numbers">${m.architecture.latentDim!}</td>${traits.map((t) => trait(t.label, t.has(m)))}<td class="l-takes-cell" data-v="${m.modalitySupport.join('')}"><span class="l-takes">${m.modalitySupport.map(well)}</span><span class="l-hear">${list(m.modalitySupport.map((a) => a.toUpperCase()))}</span></td><td class="l-first" data-v="${m.publications[0]!.year} ${author(m)}">${author(m)}, ${m.publications[0]!.year}</td></tr>`;

export const search = (hint: string): Raw => html`<div class="f-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input type="search" data-find placeholder="${hint}" aria-label="Search"></div>`;
export const assays = (rna: number, atac: number, all: number): Raw => html`<div class="f-seg" role="group" aria-label="Assay" data-filter="type"><button type="button" aria-pressed="true" value="">All ${all}</button><button type="button" aria-pressed="false" value="rna">${well('rna')}RNA ${rna}</button><button type="button" aria-pressed="false" value="atac">${well('atac')}ATAC ${atac}</button></div>`;
const count = (a: 'rna' | 'atac'): number => models.filter((m) => m.modalitySupport.includes(a)).length;

export const modelList = (): string => page({
  path: '/models/',
  title: 'The 23 models',
  picture: 'models',
  description: 'The 23 models that LAIOR is compared with, in one table: how each works, how many latent numbers it uses and which data it takes.',
  scripts: ['table'],
  body: html`<div class="f-wrap" data-kind="methods" id="table">
<div class="f-head-block"><h1>The 23 models beside LAIOR</h1>
<p class="f-lead">A filled dot means that the model has this part. LAIOR is the only one with both curved distances and a direction field, the ODE.</p></div>
<div class="f-filter" hidden>${search('Name, part or idea')}${assays(count('rna'), count('atac'), models.length)}
<select class="f-select" data-filter="group" data-query="category" aria-label="How it works"><option value="">All kinds</option>${modelGroups.map((g) => html`<option value="${g.id}">${g.label}</option>`)}</select></div>
<p class="l-count" data-count="models" aria-live="polite"></p>
<div class="f-tablebox" tabindex="0" role="region" aria-label="Table of the models"><table class="f-table is-stack l-models"><thead><tr><th scope="col">${sort('Model')}</th><th scope="col">${sort('Kind')}</th><th scope="col" class="is-num">${sort('Latent', 'Latent numbers per cell')}</th>${traits.map((t) => html`<th scope="col" class="l-trait">${sort(t.label, t.about)}</th>`)}<th scope="col">${sort('Takes')}</th><th scope="col">${sort('Reference')}</th></tr></thead>
<tbody>${laior}${models.map(row)}</tbody></table></div>
<p class="l-count" data-nothing hidden>No model fits. Try fewer words.</p>
<dl class="l-legend">${html`<div><dt>Latent</dt><dd>latent numbers per cell</dd></div>`}${traits.map((t) => html`<div><dt>${t.label}</dt><dd>${t.about}</dd></div>`)}<div><dt>Takes</dt><dd>${well('rna')} RNA, ${well('atac')} ATAC</dd></div></dl>
<div class="l-kinds f-section"><h2>Six kinds of models</h2><dl>${modelGroups.map((g) => html`<div><dt>${g.label}</dt><dd><p>${g.about[0]!.toUpperCase() + g.about.slice(1)}.</p><p>${models.filter((m) => m.category === g.id).map((m, i) => html`${i ? ', ' : ''}<a class="f-link" href="${modelUrl(m)}">${m.name}</a>`)}</p></dd></div>`)}</dl></div>
</div>`,
});

/* ---- one model */

/** The formulas of the records are plain text: x_i, x_{i-1}, x^(l). Here they get low and high letters. */
export const typeset = (t: string): Raw => {
  let s = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const part = (x: string): string => x.replace(/^[{(]|[})]$/g, '');
  s = s.replace(/_(\{[^}]*\}|[A-Za-z0-9α-ωθ]+(?=[^A-Za-z0-9α-ωθ]|$))/g, (_, x: string) => `<sub>${part(x)}</sub>`).replace(/\^(\{[^}]*\}|\([^)]*\)|[A-Za-z0-9+]+)/g, (_, x: string) => `<sup>${part(x)}</sup>`);
  // single letters are quantities, longer words are names
  return raw(s.replace(/(<[^>]+>|&[a-z]+;)|(?<![A-Za-z])([A-Za-z]\u0302?)(?![A-Za-z\u0302])/g, (_, skip: string | undefined, letter: string) => skip ?? `<i>${letter}</i>`));
};

interface Step { name: string; net: boolean; from: number; to: number; note?: string }
const wide = 1, narrow = .17;
/** The steps of the record; an encoder narrows the band, a decoder widens it. */
const stepsOf = (m: Model): Step[] => {
  let now = wide, noted = false;
  return m.logic.dataFlow.split(' → ').map((name) => {
    const encoder = /encoders?\b/i.test(name), decoder = /decoder/i.test(name) && !/no decoder/i.test(name), noise = /noise predictor/i.test(name), from = now;
    now = encoder ? narrow : decoder ? wide : now;
    const first = !noted && !encoder && now === narrow && !decoder; if (first) noted = true;
    return { name: name.replace(/ \(No Decoder\)/, ''), net: encoder || decoder || noise, from, to: now, note: first ? `${m.architecture.latentDim} numbers per cell` : undefined };
  });
};
const dark = (steps: Step[]): string => list(steps.filter((s) => s.net).map((s) => /noise/i.test(s.name) ? 'the network that predicts the noise' : /decoder/i.test(s.name) ? 'the decoder' : 'the encoder'));
const flow = (m: Model): Raw => html`<figure class="f-stage"><ol class="l-flow">${stepsOf(m).map((s) => html`<li${s.net ? raw(' class="is-net"') : ''} style="--a:${s.from};--b:${s.to}"><i aria-hidden="true"></i><span>${s.net ? html`<b>${s.name}</b>` : s.name}${s.note ? html`<small>${s.note}</small>` : ''}</span></li>`)}</ol>
<figcaption>Drawing: the steps of the model, not data. In full colour: ${dark(stepsOf(m))}. The width of the band stands for how many numbers describe a cell, not to scale.</figcaption></figure>`;

export const modelPage = (m: Model): string => {
  const g = groupOf(m), ref = m.publications[0]!, wrapper = wrapperOf(m), has = traits.filter((t) => t.has(m)), others = models.filter((x) => x.category === m.category && x !== m);
  const text = `${m.name} in the LAIOR comparison: ${m.description[0]!.toLowerCase() === 'v' ? 'a ' : ''}${m.description}`;
  return page({
    path: `/models/${m.id}/`,
    title: m.name,
    picture: 'models',
    description: (text.length > 156 ? `${m.description}` : text).slice(0, 158),
    body: html`<div class="f-wrap" data-kind="methods">
<div class="f-head-block"><h1>${m.name}</h1><p class="f-lead">${m.description}.</p></div>
${flow(m)}
<div class="f-section f-two is-even"><div><h2>Parts</h2><dl class="l-signs is-wide">${m.logic.keyComponents.map((k) => html`<div><dt>${k.name}</dt><dd>${k.description}</dd></div>`)}</dl>
<h2 class="l-next">Loss</h2><dl class="l-signs is-wide">${(m.logic.loss ?? []).map((l) => html`<div><dt>${typeset(l.name)}</dt><dd>${typeset(l.formula)}</dd></div>`)}</dl>
${m.logic.mathematicalFormulation ? html`<h2 class="l-next">In formulas</h2><ul class="l-lines">${m.logic.mathematicalFormulation.split('; ').map((x) => html`<li>${typeset(x)}</li>`)}</ul>` : ''}</div>
<div><h2>Facts</h2><dl class="f-facts l-under"><div><dt>Kind</dt><dd><a href="${url(`/models/?category=${g.id}`)}">${g.label}</a></dd></div><div><dt>Takes</dt><dd>${takes(m)}</dd></div><div><dt>Latent numbers</dt><dd>${m.architecture.latentDim!}</dd></div><div><dt>Latent space</dt><dd>${spaceOf(m).name}</dd></div><div><dt>Network</dt><dd>${m.architecture.architectureType.replace(/ \((VAE|VAE-like|Encoder-Only)( Architecture)?\)/, '')}</dd></div><div><dt>Written with</dt><dd>${m.frameworks.join(', ')}</dd></div></dl>
${has.length ? html`<p class="l-under">Marked in the table: ${list(has.map((t) => t.id === 'ode' ? 'ODE' : t.label.toLowerCase()))}.</p>` : ''}
<h2 class="l-next">Reference</h2><p class="f-text l-under">${ref.authors!} (${ref.year}). ${ref.title.replace(/\.$/, '')}.</p>
<p class="l-under">${wrapper ? html`The LAIOR package has a <a class="f-link" href="${links.code}/blob/main/${wrapper}">class for ${m.name}</a>. ` : ''}${m.modalitySupport.length === 2 ? html`It takes all <a class="f-link" href="${url('/datasets/')}">${studies.length} data sets</a> of this site.` : html`It takes the <a class="f-link" href="${url(`/datasets/?type=${m.modalitySupport[0]!.toUpperCase()}`)}">${studies.filter((d) => m.modalitySupport.includes(d.assay)).length} ${m.modalitySupport[0]!.toUpperCase()} data sets</a> of this site.`}</p>
${others.length ? html`<p class="l-under">Of the same kind: ${others.map((x, i) => html`${i ? ', ' : ''}<a class="f-link" href="${modelUrl(x)}">${x.name}</a>`)}.</p>` : ''}</div></div>
${around(models, m, modelUrl, (x) => x.name, 'Models')}
</div>`,
  });
};
