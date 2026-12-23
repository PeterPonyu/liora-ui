import { url } from './config.ts';
import { assayName, models, organisms, studies, subjectIds, subjects, type Assay, type Study } from './data.ts';
import { html, type Raw } from './html.ts';
import { page } from './layout.ts';
import { assays, search } from './models.ts';
import { around, assayTag, modelUrl, studyUrl } from './signs.ts';

const sort = (label: string): Raw => html`<button type="button" data-sort>${label}</button>`;
const number = (a: Assay): number => studies.filter((d) => d.assay === a).length;
const row = (d: Study): Raw => html`<tr data-type="${d.assay}" data-species="${d.organism}" data-subject="${d.subject}" data-id="${d.accession}" data-more="${d.author} ${d.description}"><td class="is-id" data-v="${d.accession.replace(/\D/g, '').padStart(9, '0')}"><a href="${studyUrl(d)}">${d.accession}</a></td><td class="is-main">${d.title}</td><td>${d.organism}</td><td class="l-assay">${assayTag(d.assay)}</td><td class="l-source">${d.source}</td><td class="l-platform">${d.platform.replace(/^Illumina /, '')}</td></tr>`;

export const studyList = (): string => page({
  path: '/datasets/',
  title: 'The 66 data sets',
  picture: 'datasets',
  description: 'The 66 public single-cell data sets of the LAIOR comparison, 48 RNA and 18 ATAC, with species, sample source, platform and accession number.',
  scripts: ['table'],
  plate: true,
  body: html`<div class="f-wrap" data-kind="data" id="table">
<div class="f-head-block f-two l-data-head"><div><h1>66 public data sets</h1>
<p class="f-lead">${number('rna')} measure RNA, ${number('atac')} open chromatin. Every record gives the source of the cells and the design of the study as the authors deposited them.</p></div>
<well-plate site="laior" note="Each well is one public study and keeps its place on all of these sites. The filled ones are used here; S-SUBS8 is the 66th, but no GEO series. Pick a well to read the study."></well-plate></div>
<div class="f-filter" hidden>${search('Accession, title, tissue, author')}${assays(number('rna'), number('atac'), studies.length)}
<select class="f-select" data-filter="species" aria-label="Species"><option value="">All species</option>${organisms.map((o) => html`<option>${o}</option>`)}</select>
<select class="f-select" data-filter="subject" aria-label="Subject"><option value="">All subjects</option>${subjectIds.map((s) => html`<option value="${s}">${subjects[s].label}</option>`)}</select></div>
<div class="l-bar"><p class="l-count" data-count="data sets" aria-live="polite"></p><a class="f-link" href="${url('/laior-datasets.csv')}" download>Download the table as CSV</a></div>
<div class="f-tablebox" tabindex="0" role="region" aria-label="Table of the data sets"><table class="f-table is-stack l-studies"><thead><tr><th scope="col">${sort('Accession')}</th><th scope="col">${sort('Title')}</th><th scope="col">${sort('Species')}</th><th scope="col">${sort('Assay')}</th><th scope="col">${sort('Sample source')}</th><th scope="col">${sort('Platform')}</th></tr></thead>
<tbody>${studies.map(row)}</tbody></table></div>
<p class="l-count" data-nothing hidden>No data set fits. Try fewer words.</p>
<p class="l-under f-section">The sample source is one sample of the study, in the words of its record. The article reports on 118 data sets; these 66 are among them.</p>
</div>`,
});

const cell = (t: string): string => /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
export const studyTable = (): string => [['accession', 'assay', 'title', 'species', 'sample source', 'platform', 'authors', 'record'], ...studies.map((d) => [d.accession, assayName[d.assay], d.title, d.species, d.source, d.platform, d.author, d.record])].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';

export const studyPage = (d: Study): string => {
  const kind = d.assay === 'atac' ? 'simulated' : 'data', takers = models.filter((m) => m.modalitySupport.includes(d.assay));
  const near = studies.filter((x) => x !== d && x.subject === d.subject), close = [...near].sort((a, b) => Number(b.organism === d.organism) + 2 * Number(b.assay === d.assay) - Number(a.organism === d.organism) - 2 * Number(a.assay === d.assay)).slice(0, 5);
  return page({
    path: `/datasets/${d.slug}/`,
    title: `${d.accession}, ${assayName[d.assay]}`,
    picture: 'datasets',
    description: `${d.accession}: ${d.title}`.length > 156 ? `${`${d.accession}: ${d.title}`.slice(0, 153).replace(/\s+\S*$/, '')} …` : `${d.accession}: ${d.title}`,
    body: html`<div class="f-wrap" data-kind="${kind}">
<div class="f-head-block"><h1>${d.accession}</h1><p class="f-lead l-title">${d.title}</p>
<p><a class="f-btn" href="${d.record}">Open ${d.accession} in ${d.recordName}</a></p></div>
<dl class="f-facts"><div><dt>Assay</dt><dd>${assayTag(d.assay)}</dd></div><div><dt>Species</dt><dd>${d.organism}</dd></div><div><dt>Sample source</dt><dd>${d.source}</dd></div><div><dt>Platform</dt><dd>${d.platform}</dd></div></dl>
<div class="f-section f-two is-even"><div class="f-text"><h2>Design of the study</h2><p>${d.description}</p><p class="f-small f-soft">Text from the ${d.recordName} record. Submitted by ${d.author.replace(/\.$/, '')}.</p></div>
<div><h2>Related data sets</h2><ul class="l-near">${close.map((x) => html`<li><a href="${studyUrl(x)}">${x.accession}</a> ${assayTag(x.assay)}<span>${x.title}</span></li>`)}</ul>
<p class="l-under"><a class="f-link" href="${url(`/datasets/?subject=${d.subject}`)}">${subjects[d.subject].label}: all ${near.length + 1} in the table</a></p></div></div>
<p class="l-takers"><b>${takers.length} models beside LAIOR take ${assayName[d.assay]} data:</b> ${takers.map((m, i) => html`${i ? ', ' : ''}<a class="f-link" data-kind="methods" href="${modelUrl(m)}">${m.name}</a>`)}.</p>
${around(studies, d, studyUrl, (x) => x.accession, 'Data sets')}
</div>`,
  });
};
