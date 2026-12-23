/** Small signs that several pages share. */

import type { Metric, Model } from '../types/models.ts';
import { assayName, type Assay, type Study } from './data.ts';
import { html, raw, type Raw } from './html.ts';
import { url } from './config.ts';

/** A round well is RNA, a square one ATAC. */
export const well = (assay: Assay): Raw => raw(`<i class="f-well${assay === 'atac' ? ' is-square' : ''}" data-kind="${assay === 'atac' ? 'simulated' : 'data'}"></i>`);
export const assayTag = (assay: Assay): Raw => html`<span class="f-tag">${well(assay)}${assayName[assay]}</span>`;
export const takes = (m: Model): Raw => html`<span class="l-takes">${m.modalitySupport.map(assayTag)}</span>`;

/** Which way is better: a stroke of the direction field that points up or down. */
export const way = (m: Metric): Raw => raw(`<svg class="l-way" viewBox="0 0 12 18" width="12" height="18" aria-hidden="true"><g${m.betterDirection === 'lower' ? ' transform="rotate(180 6 9)"' : ''}><path d="M6 15V3M2.2 6.6 6 2.6l3.8 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`);
export const wayWords = (m: Metric): string => `${m.betterDirection === 'higher' ? 'higher' : 'lower'} is better`;

export const studyUrl = (d: Study): string => url(`/datasets/${d.slug}/`);
export const modelUrl = (m: Model): string => url(`/models/${m.id}/`);
export const metricUrl = (m: Metric): string => url(`/metrics/${m.id}/`);

/** The step to the record before and after this one. */
export const around = <T>(all: T[], at: T, link: (x: T) => string, text: (x: T) => string, label: string): Raw => {
  const i = all.indexOf(at), before = all[i - 1], after = all[i + 1];
  return html`<nav class="l-around" aria-label="${label}">${before ? html`<a rel="prev" href="${link(before)}"><span>Previous</span><b>${text(before)}</b></a>` : raw('<span></span>')}${after ? html`<a rel="next" href="${link(after)}"><span>Next</span><b>${text(after)}</b></a>` : ''}</nav>`;
};
