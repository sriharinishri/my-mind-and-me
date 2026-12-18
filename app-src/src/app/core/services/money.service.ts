import { Injectable, computed, inject } from '@angular/core';
import { Store } from './store.service';
import { MoneyEntry } from '../data/models';
import { MoneyKind } from '../data/constants';
import { pad, parse } from '../util/dates';
import { sum, uid } from '../util/format';

export interface Totals { spend: number; income: number; save: number; balance: number }
export const kindOf = (x: MoneyEntry): MoneyKind => (x.kind || 'spend') as MoneyKind;

/** Money entries: spent, income and saved. Diary and Money share the same entries. */
@Injectable({ providedIn: 'root' })
export class MoneyService {
  private store = inject(Store);
  readonly all = computed(() => this.store.rows<MoneyEntry>('x-'));

  /** Entries whose date starts with a prefix: '2026', '2026-12' or '2026-12-17'. */
  on(prefix: string) {
    return this.all().filter(x => (x.date || '').startsWith(prefix)).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.created || 0) - (a.created || 0));
  }
  totals(list: MoneyEntry[]): Totals {
    const k = (kind: MoneyKind) => sum(list.filter(x => kindOf(x) === kind).map(x => +x.amt));
    const t = { spend: k('spend'), income: k('income'), save: k('save'), balance: 0 };
    t.balance = t.income - t.spend - t.save;
    return t;
  }
  /** Twelve month rows for a year. */
  months(year: string) {
    return Array.from({ length: 12 }, (_, i) => {
      const k = `${year}-${pad(i + 1)}`, d = parse(k + '-01');
      return { k, short: d.toLocaleDateString(undefined, { month: 'short' }), full: d.toLocaleDateString(undefined, { month: 'long' }), ...this.totals(this.on(k)) };
    });
  }
  add(e: { kind: MoneyKind; label: string; amt: number; cat: string; need?: string; date: string }) {
    if (!e.label?.trim() || !(+e.amt > 0)) return false;
    this.store.put('x-' + uid(), { ...e, label: e.label.trim(), amt: +e.amt, need: e.kind === 'spend' ? e.need || '' : '', created: Date.now() });
    return true;
  }
}
