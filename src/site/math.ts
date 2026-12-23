/** Small helpers for MathML. Letters stand in the typeface of the site: italic for quantities, upright for names. */

import { raw, type Raw } from './html.ts';

type M = string;
/** A quantity: one letter, set in italics. */
export const v = (t: string): M => `<mi mathvariant="normal">${t}</mi>`;
/** A name or word, upright. */
export const w = (t: string): M => `<mtext>${t}</mtext>`;
export const n = (t: string | number): M => `<mn>${t}</mn>`;
export const o = (t: string): M => `<mo>${t}</mo>`;
/** An operator without space around it, for |x| and brackets that must not grow. */
export const tight = (t: string): M => `<mo stretchy="false" lspace="0" rspace="0">${t}</mo>`;
export const row = (...m: M[]): M => `<mrow>${m.join('')}</mrow>`;
export const frac = (a: M, b: M): M => `<mfrac>${row(a)}${row(b)}</mfrac>`;
export const sub = (a: M, b: M): M => `<msub>${row(a)}${row(b)}</msub>`;
export const sup = (a: M, b: M): M => `<msup>${row(a)}${row(b)}</msup>`;
export const hat = (a: M): M => `<mover accent="true">${row(a)}<mo stretchy="false">^</mo></mover>`;
/** A space between a number and a word, or between two formulas. */
export const gap: M = '<mspace width="0.45em"></mspace>';
export const paren = (...m: M[]): M => row(tight('('), ...m, tight(')'));
export const sum = (under?: M, above?: M): M => under && above ? `<munderover><mo>∑</mo>${row(under)}${row(above)}</munderover>` : under ? `<munder><mo>∑</mo>${row(under)}</munder>` : '<mo>∑</mo>';
export const math = (label: string, ...m: M[]): Raw => raw(`<math display="block" aria-label="${label}">${m.join('')}</math>`);
export const inline = (label: string, ...m: M[]): Raw => raw(`<math aria-label="${label}">${m.join('')}</math>`);
