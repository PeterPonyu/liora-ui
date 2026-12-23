/** The numbers on the metric pages are computed by src/site/measures.ts. measures.json holds a few invented cells and the values that
    scikit-learn and SciPy give for them; the values of the latent-space metrics come from the package iaode. */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as m from '../src/site/measures.ts';

const { points, groups, clusters, latent, view, variances, expected } = JSON.parse(readFileSync(new URL('./measures.json', import.meta.url), 'utf8')) as {
  points: number[][]; groups: number[]; clusters: number[]; latent: number[][]; view: number[][]; variances: number[]; expected: Record<string, number> & { qnx: number[] };
};
const same = (value: number, name: string): void => assert.ok(Math.abs(value - expected[name]!) < 1e-8, `${name}: ${value}, not ${expected[name]}`);

test('clusters', () => {
  same(m.nmi(groups, clusters), 'nmi'); same(m.ari(groups, clusters), 'ari');
  same(m.silhouette(points, clusters), 'asw'); same(m.daviesBouldin(points, clusters), 'dav'); same(m.calinskiHarabasz(points, clusters), 'cal');
});

test('latent numbers and flat views', () => {
  const q = m.quality(latent, view);
  same(m.meanCorrelation(latent), 'cor'); same(q.distances, 'distances');
  q.q.forEach((v, i) => assert.ok(Math.abs(v - expected.qnx[i]!) < 1e-8, `Q_NX(${i + 1}): ${v}`));
});

test('variance along the main directions', () => {
  const s = m.spectrum(variances);
  for (const name of ['manifold', 'spectral', 'participation', 'anisotropy', 'direction', 'noise', 'core', 'overall'] as const) same(s[name], name);
});
