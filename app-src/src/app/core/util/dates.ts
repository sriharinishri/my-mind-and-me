/** Date helpers. All dates in the app are local "YYYY-MM-DD" strings. */

export const pad = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s: string) => {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
export const today = () => ymd(new Date());
export const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
};
/** Whole days from a to b. */
export const diff = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 864e5);
export const yearDays = (y: string | number) => ((+y % 4 === 0 && +y % 100 !== 0) || +y % 400 === 0 ? 366 : 365);
export const dayOfYear = (s: string) => diff(s.slice(0, 4) + '-01-01', s) + 1;
/** Monday of the week that contains s. */
export const weekKey = (s: string) => {
  const d = parse(s);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return ymd(d);
};
export const shiftMonth = (m: string, n: number) => {
  const d = parse(m + '-01');
  d.setMonth(d.getMonth() + n);
  return ymd(d).slice(0, 7);
};
export const daysInMonth = (m: string) => {
  const d = parse(m + '-01');
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
};
export const range = (start: string, days: number) => Array.from({ length: days }, (_, i) => addDays(start, i));

/* ---------- display formats ---------- */
const loc = undefined;
export const fLong = (s: string) => parse(s).toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const fShort = (s: string) => (s ? parse(s).toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric' }) : '');
export const fDM = (s: string) => (s ? parse(s).toLocaleDateString(loc, { day: 'numeric', month: 'short' }) : '');
export const fMonth = (m: string) => parse(m + '-01').toLocaleDateString(loc, { month: 'long', year: 'numeric' });
export const fMonthName = (m: string, style: 'long' | 'short' = 'long') => parse(m + '-01').toLocaleDateString(loc, { month: style });
export const fWeekday = (s: string, style: 'long' | 'short' | 'narrow' = 'long') => parse(s).toLocaleDateString(loc, { weekday: style });
/** "17 December 2026 Thursday" — the diary heading format. */
export const fDiary = (s: string) => {
  const d = parse(s);
  return `${d.getDate()} ${d.toLocaleDateString(loc, { month: 'long' })} ${d.getFullYear()} ${d.toLocaleDateString(loc, { weekday: 'long' })}`;
};
export const fTime = (t: string) => t || '';
