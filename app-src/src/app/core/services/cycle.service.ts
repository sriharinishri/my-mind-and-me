import { Injectable, computed, inject } from '@angular/core';
import { Store } from './store.service';
import { Period } from '../data/models';
import { addDays, diff, today } from '../util/dates';
import { mean, uid } from '../util/format';

export interface CycleInfo {
  ps: (Period & { id: string })[]; avg: number; plen: number; hasAvg: boolean;
  last?: Period & { id: string }; next?: string; min?: number; max?: number;
}
export type DayMark = { k?: 'per' | 'pp' | 'fert' | 'ovu'; n?: number };

/** Period history and gentle estimates. Estimates are never medical advice. */
@Injectable({ providedIn: 'root' })
export class CycleService {
  private store = inject(Store);

  readonly info = computed<CycleInfo>(() => {
    const ps = this.store.rows<Period>('p-').filter(p => p.start).sort((a, b) => a.start.localeCompare(b.start));
    const gaps = ps.slice(1).map((p, i) => diff(ps[i].start, p.start)).filter(g => g >= 15 && g <= 60);
    const avg = gaps.length ? Math.round(mean(gaps)) : 28;
    const lens = ps.filter(p => p.end).map(p => diff(p.start, p.end!) + 1).filter(n => n > 0 && n <= 15);
    const plen = lens.length ? Math.round(mean(lens)) : 5;
    const last = ps[ps.length - 1];
    let next = last ? addDays(last.start, avg) : undefined;
    while (next && next < today() && diff(next, today()) > avg) next = addDays(next, avg);
    return { ps, avg, plen, last, next, hasAvg: gaps.length > 0, min: gaps.length ? Math.min(...gaps) : undefined, max: gaps.length ? Math.max(...gaps) : undefined };
  });

  periodEnd(p: Period, C: CycleInfo) {
    if (p.end) return p.end;
    const cap = addDays(p.start, 9), t = today();
    return p === C.last && t <= cap && t >= p.start ? t : addDays(p.start, C.plen - 1);
  }
  mark(d: string, C = this.info()): DayMark {
    for (const p of C.ps) if (d >= p.start && d <= this.periodEnd(p, C)) return { k: 'per', n: diff(p.start, d) + 1 };
    if (!C.last || d <= C.last.start) return {};
    const o = diff(C.last.start, d), k = Math.floor(o / C.avg), off = o - k * C.avg;
    if (k > 12) return {};
    if (k >= 1 && off < C.plen) return { k: 'pp' };
    const ov = C.avg - 14;
    if (off === ov) return { k: 'ovu' };
    if (off >= ov - 5 && off <= ov + 1) return { k: 'fert' };
    return {};
  }
  /** Day of the cycle on date d (1 = first period day), or null. */
  cycleDay(d: string, C = this.info()) {
    let s: string | null = null;
    for (const p of C.ps) if (p.start <= d) s = p.start;
    if (!s) return null;
    const n = diff(s, d) + 1;
    return n <= C.avg * 2 ? n : null;
  }
  start(d: string) { this.store.put('p-' + uid(), { start: d, end: '', created: Date.now() }); }
  end(d: string) {
    const p = this.info().ps.filter(x => !x.end && x.start <= d).pop();
    if (p) this.store.patch(p.id, 'end', d);
  }
}
