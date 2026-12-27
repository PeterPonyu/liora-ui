/** html`<p>${text}</p>` escapes every value, except what html`` or raw() made. */

export class Raw {
  text: string;
  constructor(text: string) { this.text = text; }
  toString(): string { return this.text; }
}

export type Part = Raw | string | number | null | undefined | false | Part[];

export const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const put = (v: Part): string => {
  if (Array.isArray(v)) return v.map(put).join('');
  if (v instanceof Raw) return v.text;
  return v === null || v === undefined || v === false ? '' : esc(String(v));
};

export const raw = (text: string): Raw => new Raw(text);
export const html = (text: TemplateStringsArray, ...values: Part[]): Raw => new Raw(text.reduce((out, t, i) => out + t + (i < values.length ? put(values[i]) : ''), ''));

/** "a", "a and b", "a, b and c" */
export const list = (words: string[]): string => words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
export const plural = (n: number, one: string, many = one + 's'): string => `${n} ${n === 1 ? one : many}`;

/** Small signs in a sentence: *a* is set in italics, Q_NX, λ_2 and λ_{i+1} get a low index, e^β a high one. */
export const fine = (t: string): Raw => raw(esc(t)
  .replace(/Q_NX\(K\)/g, '*Q*_NX(*K*)').replace(/K_max/g, '*K*_max')
  .replace(/_(?:\{([^}]+)\}|(\*\w\*|[A-Z]+|[a-z]+|\d))/g, (_, long: string | undefined, short: string) => `<sub>${long ?? short}</sub>`).replace(/\^(\w+|β)/g, '<sup>$1</sup>')
  .replace(/\*([^*]+)\*|[λβρ]/g, (all, inner: string | undefined) => `<i>${inner ?? all}</i>`));
