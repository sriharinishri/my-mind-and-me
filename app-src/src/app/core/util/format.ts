/** Number, money and object helpers. */

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const sum = (a: number[]) => a.reduce((s, x) => s + (+x || 0), 0);
export const mean = (a: number[]) => (a.length ? sum(a) / a.length : 0);
export const round1 = (n: number) => Math.round(n * 10) / 10;

/** Indian rupee format: ₹1,23,456 */
export const rs = (n: number) => '₹' + (Math.round((+n || 0) * 100) / 100).toLocaleString('en-IN');
/** Compact rupees: ₹12.5k, ₹1.2L */
export const rsK = (n: number) =>
  n >= 1e5 ? '₹' + (n / 1e5).toFixed(1).replace(/\.0$/, '') + 'L' : n >= 1e3 ? '₹' + (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : rs(n);

/** Read a dotted path such as "diet.lunch" or "grat.0". */
export const getP = (o: any, p: string) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);

/** Write a dotted path, creating objects / arrays on the way. */
export function setP(o: any, p: string, v: unknown) {
  const ks = p.split('.');
  let a = o;
  ks.slice(0, -1).forEach((k, i) => {
    if (a[k] == null) a[k] = /^\d+$/.test(ks[i + 1]) ? [] : {};
    a = a[k];
  });
  a[ks[ks.length - 1]] = v;
}

export const clone = <T>(o: T): T => JSON.parse(JSON.stringify(o ?? {}));

/** Change of a number between two periods, as text with a sign. */
export const signed = (n: number, digits = 1) => {
  const r = +n.toFixed(digits);
  return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r);
};
